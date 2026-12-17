// Extension: adlc-deck
// Serves the built Slidev deck on eval-driven development (40 minutes)
// from ./dist in the side panel. Fully offline: no CDN, no network at runtime.
// Source project: deck/ in MSFT-TKENDRICK/GitHub-ADLC (npm run build, then copy dist here).

import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { joinSession, createCanvas } from "@microsoft/copilot-sdk/extension";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "dist");
const TYPES = {
    ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
    ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".woff": "font/woff", ".ico": "image/x-icon",
    ".mp4": "video/mp4", ".webm": "video/webm", ".txt": "text/plain; charset=utf-8",
};

const servers = new Map();

// Videos need byte ranges: without them Chromium cannot seek, so the recording player cannot jump between steps.
async function startServer() {
    const server = createServer((req, res) => {
        const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
        const file = normalize(join(root, urlPath.endsWith("/") ? `${urlPath}index.html` : urlPath));
        if (file !== root && !file.startsWith(root + sep)) { res.statusCode = 403; return res.end("forbidden"); }
        if (!existsSync(file) || statSync(file).isDirectory()) { res.statusCode = 404; return res.end("not found"); }
        const size = statSync(file).size;
        const type = TYPES[extname(file).toLowerCase()] || "application/octet-stream";
        const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
        if (range && (range[1] || range[2])) {
            const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
            const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
            if (start >= size || start > end) {
                res.writeHead(416, { "Content-Range": `bytes */${size}` });
                return res.end();
            }
            res.writeHead(206, { "Content-Type": type, "Content-Length": end - start + 1, "Content-Range": `bytes ${start}-${end}/${size}`, "Accept-Ranges": "bytes" });
            if (req.method === "HEAD") return res.end();
            return createReadStream(file, { start, end }).pipe(res);
        }
        res.writeHead(200, { "Content-Type": type, "Content-Length": size, "Accept-Ranges": "bytes" });
        if (req.method === "HEAD") return res.end();
        createReadStream(file).pipe(res);
    });
    await new Promise((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    return { server, base: `http://127.0.0.1:${port}/` };
}

await joinSession({
    canvases: { definitions: [
        createCanvas({
            id: "adlc-deck",
            displayName: "AI-driven SDLC with eval-driven delivery",
            description: "40-minute GitHub workshop: an AI-driven SDLC with eval-driven delivery. Measure, gate, grade, improve and ship an agent's work, with VS Code recordings of the demo repo.",
            inputSchema: {
                type: "object",
                properties: { slide: { type: "integer", minimum: 1, maximum: 30, description: "Slide to open on (1-based). Default 1." } },
            },
            open: async (ctx) => {
                if (!existsSync(join(root, "index.html"))) {
                    throw new Error(`Deck build not found at ${root}. Run npm run build in the deck folder of GitHub-ADLC and copy dist here.`);
                }
                let entry = servers.get(ctx.instanceId);
                if (!entry) {
                    entry = await startServer();
                    servers.set(ctx.instanceId, entry);
                }
                const slide = Number.isInteger(ctx.input?.slide) ? ctx.input.slide : 1;
                return { title: "AI-driven SDLC with eval-driven delivery", url: `${entry.base}#/${slide}` };
            },
            onClose: async (ctx) => {
                const entry = servers.get(ctx.instanceId);
                if (entry) {
                    servers.delete(ctx.instanceId);
                    await new Promise((resolveClose) => entry.server.close(() => resolveClose()));
                }
            },
        }),
    ] },
});
