const maxHeaderBytes = 512 * 1024;

function readPngDimensions(buffer) {
  if (buffer.length < 24) return null;
  const signature = '89504e470d0a1a0a';
  if (buffer.subarray(0, 8).toString('hex') !== signature) return null;
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
    format: 'png',
  };
}

function readJpegDimensions(buffer) {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) return null;
  const startOfFrameMarkers = new Set([
    0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7,
    0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
  ]);
  let offset = 2;
  while (offset + 8 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    while (offset < buffer.length && buffer[offset] === 0xff) offset += 1;
    const marker = buffer[offset];
    offset += 1;
    if (marker === 0xd8 || marker === 0xd9) continue;
    if (offset + 2 > buffer.length) break;
    const segmentLength = buffer.readUInt16BE(offset);
    if (segmentLength < 2 || offset + segmentLength > buffer.length) break;
    if (startOfFrameMarkers.has(marker) && segmentLength >= 7) {
      return {
        width: buffer.readUInt16BE(offset + 5),
        height: buffer.readUInt16BE(offset + 3),
        format: 'jpeg',
      };
    }
    offset += segmentLength;
  }
  return null;
}

function readWebpDimensions(buffer) {
  if (buffer.length < 30 || buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') return null;
  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const chunkType = buffer.toString('ascii', offset, offset + 4);
    const chunkSize = buffer.readUInt32LE(offset + 4);
    const dataOffset = offset + 8;
    if (chunkType === 'VP8X' && dataOffset + 10 <= buffer.length) {
      return {
        width: 1 + buffer.readUIntLE(dataOffset + 4, 3),
        height: 1 + buffer.readUIntLE(dataOffset + 7, 3),
        format: 'webp',
      };
    }
    if (chunkType === 'VP8 ' && dataOffset + 10 <= buffer.length && buffer[dataOffset + 3] === 0x9d && buffer[dataOffset + 4] === 0x01 && buffer[dataOffset + 5] === 0x2a) {
      return {
        width: buffer.readUInt16LE(dataOffset + 6) & 0x3fff,
        height: buffer.readUInt16LE(dataOffset + 8) & 0x3fff,
        format: 'webp',
      };
    }
    if (chunkType === 'VP8L' && dataOffset + 5 <= buffer.length && buffer[dataOffset] === 0x2f) {
      const bits = buffer.readUInt32LE(dataOffset + 1);
      return {
        width: (bits & 0x3fff) + 1,
        height: ((bits >> 14) & 0x3fff) + 1,
        format: 'webp',
      };
    }
    offset = dataOffset + chunkSize + (chunkSize % 2);
  }
  return null;
}

export function readImageDimensions(buffer) {
  return readPngDimensions(buffer) || readJpegDimensions(buffer) || readWebpDimensions(buffer);
}

function validateRemoteUrl(value) {
  const url = new URL(String(value || ''));
  if (url.protocol !== 'https:') throw new Error(`结果地址不是 HTTPS：${url.protocol || '未知协议'}`);
  if (url.username || url.password) throw new Error('结果地址包含不允许的认证信息');
  const hostname = url.hostname.toLowerCase();
  if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1' || hostname.endsWith('.local')) {
    throw new Error(`结果地址指向本地网络：${hostname}`);
  }
  return url;
}

async function readResponseHeader(response) {
  const reader = response.body?.getReader();
  if (!reader) return Buffer.alloc(0);
  const chunks = [];
  let total = 0;
  try {
    while (total < maxHeaderBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = Buffer.from(value);
      chunks.push(chunk);
      total += chunk.length;
      if (readImageDimensions(Buffer.concat(chunks, total))) break;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  return Buffer.concat(chunks, total).subarray(0, maxHeaderBytes);
}

export async function inspectRemoteImage(value) {
  let url;
  try {
    url = validateRemoteUrl(value);
    const response = await fetch(url, {
      redirect: 'follow',
      headers: {
        Accept: 'image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8',
        Range: `bytes=0-${maxHeaderBytes - 1}`,
        'User-Agent': 'BJ-Studio/1.0 image-metadata-check',
      },
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok && response.status !== 206) {
      throw new Error(`图片地址返回 HTTP ${response.status}`);
    }
    const buffer = await readResponseHeader(response);
    const dimensions = readImageDimensions(buffer);
    if (!dimensions?.width || !dimensions?.height) {
      const contentType = response.headers.get('content-type') || '未知格式';
      throw new Error(`无法从图片文件头读取尺寸，Content-Type 为 ${contentType}`);
    }
    return {
      url: String(value),
      finalUrl: response.url || String(value),
      width: dimensions.width,
      height: dimensions.height,
      format: dimensions.format,
      contentType: response.headers.get('content-type') || '',
      contentLength: Number(response.headers.get('content-length') || 0),
      error: '',
    };
  } catch (error) {
    return {
      url: String(value || ''),
      finalUrl: url?.href || '',
      width: 0,
      height: 0,
      format: '',
      contentType: '',
      contentLength: 0,
      error: error?.name === 'TimeoutError' ? '读取图片地址超时（30 秒）' : (error?.message || String(error)),
    };
  }
}
