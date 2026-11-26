const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  // Normalize URL
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  let pathname = decodeURIComponent(parsedUrl.pathname);

  // Default headers for performance & CORS
  res.setHeader('Access-Control-Allow-Origin', '*');

  // Handle routes
  if (pathname === '/' || pathname === '/index.html') {
    serveFile(res, path.join(__dirname, 'index.html'));
    return;
  }
    if (pathname === '/about' || pathname === '/about.html') {
    res.writeHead(302, { 'Location': '/#3' });
    res.end();
    return;
  }
if (pathname === '/project-1' || pathname === '/project-1.html') {
    serveFile(res, path.join(__dirname, 'project-1.html'));
    return;
  }
  if (pathname === '/project-2' || pathname === '/project-2.html') {
    serveFile(res, path.join(__dirname, 'project-2.html'));
    return;
  }

  // Handle static files
  if (req.method === "POST" && pathname === "/api/save-json") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      fs.writeFileSync(path.join(__dirname, "temp_data.json"), body);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "ok" }));
    });
    return;
  }
  if (req.method === "POST" && pathname === "/api/save-cropped") {
    const name = parsedUrl.searchParams.get("name") || "cropped";
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      const base64Data = body.replace(/^data:image\/png;base64,/, "");
      fs.writeFileSync(path.join(__dirname, "screenshots/" + name + ".png"), Buffer.from(base64Data, "base64"));
      res.writeHead(200, { "Content-Type": "text/plain" });
      res.end("OK");
    });
    return;
  }
  if (req.method === "POST" && pathname === "/api/save-cutout") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      try {
        const json = JSON.parse(body);
        const base64Data = json.data.replace(/^data:image\/png;base64,/, "");
        fs.writeFileSync(path.join(__dirname, "images/person_cutout.png"), Buffer.from(base64Data, "base64"));
        res.writeHead(200, { "Content-Type": "text/plain" });
        res.end("OK");
        console.log("images/person_cutout.png saved successfully!");
      } catch (e) {
        res.writeHead(500, { "Content-Type": "text/plain" });
        res.end(e.message);
      }
    });
    return;
  }

  let safePath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '');
  let filePath = path.join(__dirname, safePath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    serveFile(res, filePath);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
  }
});

function serveFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('500 Internal Server Error');
      return;
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': data.length
    });
    res.end(data);
  });
}

server.listen(PORT, () => {
  console.log(`Portfolio server running at http://localhost:${PORT}`);
  console.log(`- Home / Portfolio:   http://localhost:${PORT}/`);
});
