"""仅在本机演示 HTTP 交互。Python 3.10+，无外部依赖。"""
import json
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
from xml.etree.ElementTree import Element, SubElement, tostring

ROOT = Path(__file__).resolve().parent
BOOKS = [{'id':'01', 'title':'Web & CSS'}, {'id':'02', 'title':'Web API'}, {'id':'03', 'title':'Go'}]

class Handler(BaseHTTPRequestHandler):
    def respond(self, code, kind, raw):
        self.send_response(code)
        self.send_header('Content-Type', kind+'; charset=utf-8')
        self.send_header('Content-Length', str(len(raw)))
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        parts = urlsplit(self.path)
        if parts.path in ('/', '/search'):
            return self.respond(200,'text/html',(ROOT/'index.html').read_bytes())
        if parts.path == '/app.js':
            return self.respond(200,'text/javascript',(ROOT/'app.js').read_bytes())
        if parts.path != '/api/books':
            return self.respond(404,'text/plain',b'not found')
        fields = parse_qs(parts.query)
        q = fields.get('q',[''])[0]
        if q == 'error':
            return self.respond(503,'application/json',b'{"error":"busy"}')
        if q == 'bad':
            return self.respond(200,'application/json',b'{"items":null}')
        time.sleep(1 if q == 'W' else .06)
        result = [b for b in BOOKS if q.lower() in b['title'].lower()]
        if fields.get('format') == ['xml']:
            tree = Element('books')
            for row in result:
                SubElement(tree, 'book', id=row['id']).text = row['title']
            return self.respond(200,'application/xml',tostring(tree,encoding='utf-8'))
        body = json.dumps({'items':result},ensure_ascii=False).encode()
        self.respond(200,'application/json',body)

if __name__ == '__main__':
    print('http://127.0.0.1:8312/',flush=True)
    ThreadingHTTPServer(('127.0.0.1',8312),Handler).serve_forever()
