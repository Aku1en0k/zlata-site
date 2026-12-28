const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const db = path.join(__dirname, 'reviews.jsonl');
const pages = new Set(['index.html','about.html','reviews.html','contacts.html','script.js','style.css']);
const types = {js:'text/javascript', css:'text/css', html:'text/html'};

http.createServer(async (req, res) => {
  const send = (code, body='', type='text/plain') => {
    res.writeHead(code, {'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'});
    res.end(body);
  };
  try {
    const file = req.url.split('?')[0].replace(/^\/(site2\/)?/, '') || 'index.html';
    if (file !== 'api/reviews') {
      if (!pages.has(file)) return send(404);
      return send(200,fs.readFileSync(path.join(__dirname,file)),types[file.split('.').pop()]);
    }
    if (req.method === 'GET') {
      const rows = fs.existsSync(db) ? fs.readFileSync(db,'utf8').trim().split('\n').filter(Boolean).reverse() : [];
      return send(200,'['+rows.join(',')+']','application/json');
    }
    if (req.method !== 'POST') return send(405);
    if (req.headers['content-type'] !== 'application/json') return send(415);
    let data = '';
    req.setEncoding('utf8');
    for await (const part of req) {
      data += part;
      if (data.length > 15000) return send(413);
    }
    let input;
    try { input = JSON.parse(data); } catch { return send(400); }
    const name = typeof input?.name === 'string' && input.name.trim();
    const message = typeof input?.message === 'string' && input.message.trim();
    if (!name || !message || name.length > 80 || message.length > 2000) return send(400);
    fs.appendFileSync(db,JSON.stringify({name,message,date:Date.now()})+'\n');
    send(201);
  } catch { send(500); }
}).listen(Number(process.env.PORT || 8147));
