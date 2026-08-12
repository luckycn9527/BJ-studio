import { createReadStream, statSync } from "node:fs";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";

const root = normalize(fileURLToPath(new URL(".", import.meta.url))).replace(/[\\/]+$/, "");
const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 8790);
const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml"
};

function safePath(urlPath) {
  const requested = decodeURIComponent(urlPath.split("?")[0] || "/");
  const relative = requested === "/" ? "index.html" : requested.replace(/^[/\\]+/, "");
  const resolved = normalize(join(root, relative));
  if (resolved !== root && !resolved.startsWith(`${root}${sep}`)) return null;
  return resolved;
}

const server = createServer((request, response) => {
  if ((request.url || "").split("?")[0] === "/favicon.ico") {
    response.writeHead(204);
    response.end();
    return;
  }
  const filePath = safePath(request.url || "/");
  if (!filePath) {
    response.writeHead(400, { "content-type": "text/plain; charset=utf-8" });
    response.end("Bad request");
    return;
  }
  try {
    const stats = statSync(filePath);
    if (!stats.isFile()) throw new Error("Not a file");
    response.writeHead(200, {
      "content-type": mimeTypes[extname(filePath).toLowerCase()] || "application/octet-stream",
      "cache-control": "no-cache"
    });
    createReadStream(filePath).pipe(response);
  } catch {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
});

server.listen(port, host, () => {
  console.log(`Down Research Lab: http://${host}:${port}/`);
});
