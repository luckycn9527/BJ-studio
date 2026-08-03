(() => {
  const apiBase = new URL('./api/kie/', window.location.href);

  async function request(path, options = {}) {
    const response = await fetch(new URL(path, apiBase), {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload?.ok === false) {
      const error = new Error(payload?.message || `接口请求失败（HTTP ${response.status}）`);
      error.status = response.status;
      throw error;
    }
    return payload.data ?? payload;
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('图片读取失败'));
      reader.readAsDataURL(blob);
    });
  }

  async function toDataUrl(source) {
    if (!source) throw new Error('缺少图片地址');
    if (String(source).startsWith('data:')) return String(source);
    const response = await fetch(source);
    if (!response.ok) throw new Error(`图片读取失败（HTTP ${response.status}）`);
    return blobToDataUrl(await response.blob());
  }

  window.KieClient = {
    health: () => request('health'),
    createTask: payload => request('tasks', { method: 'POST', body: JSON.stringify(payload) }),
    getTask: taskId => request(`tasks/${encodeURIComponent(taskId)}`),
    toDataUrl,
  };
})();
