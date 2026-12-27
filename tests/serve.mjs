// Minimal static file server for out/, so that testing the export needs no extra dependency.
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {extname, join, normalize} from "node:path";

const root = join(import.meta.dirname, "..", "out");
const types = {
    ".css": "text/css",
    ".html": "text/html; charset=utf-8",
    ".ico": "image/x-icon",
    ".js": "text/javascript",
    ".json": "application/json",
    ".svg": "image/svg+xml",
    ".txt": "text/plain",
    ".woff2": "font/woff2",
};

createServer(async (request, response) => {
    const {pathname} = new URL(request.url, "http://localhost");
    const path = normalize(decodeURIComponent(pathname));
    try {
        const body = await readFile(join(root, path.endsWith("/") ? `${path}index.html` : path));
        response.writeHead(200, {"content-type": types[extname(path)] ?? types[".html"]});
        response.end(body);
    } catch {
        response.writeHead(404);
        response.end("Not found");
    }
}).listen(4173);
