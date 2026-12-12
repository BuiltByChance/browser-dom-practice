import json
import struct
import threading
import zlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
SITE = 'http://127.0.0.1:8313'
API = 'http://127.0.0.1:8314'
TYPES = {'/':'text/html', '/app.js':'text/javascript', '/sw.js':'text/javascript',
         '/app.webmanifest':'application/manifest+json'}

def icon(size):
    # 纯色书本标记，按需提供两种 PNG 尺寸，示例不用下载素材。
    def block(kind,data):
        return struct.pack('>I',len(data))+kind+data+struct.pack('>I',zlib.crc32(kind+data))
    teal,white = bytes((7,84,82)), bytes((240,250,246))
    plain = teal*size
    book = teal*(size//4)+white*(size//4-2)+teal*4+white*(size//4-2)+teal*(size//4)
    pixels = b''.join(b'\x00'+(book if size//4<=h<3*size//4 else plain) for h in range(size))
    return b'\x89PNG\r\n\x1a\n'+block(b'IHDR',struct.pack('>IIBBBBB',size,size,8,2,0,0,0))+block(b'IDAT',zlib.compress(pixels))+block(b'IEND',b'')

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        path=urlsplit(self.path).path
        headers={}
        if self.server.server_port==8314:
            if path not in ('/ok','/no-header'):return self.send_error(404)
            if path=='/ok' and self.headers.get('Origin')==SITE:
                headers['Access-Control-Allow-Origin']=SITE
            headers['Vary']='Origin'
            data=json.dumps({'left':3}).encode()
            typ='application/json'
        elif path in TYPES:
            data=(ROOT/('index.html' if path=='/' else path[1:])).read_bytes()
            typ=TYPES[path]
            headers['Content-Security-Policy']=(
                "default-src 'self'; connect-src 'self' "+API+"; object-src 'none'; "
                "base-uri 'none'; frame-ancestors 'none'")
        elif path in ('/192.png','/512.png'):
            data=icon(int(path[1:4]))
            typ='image/png'
        else:return self.send_error(404)
        self.send_response(200)
        self.send_header('Content-Type',typ)
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-cache')
        for k,v in headers.items():self.send_header(k,v)
        self.end_headers()
        self.wfile.write(data)

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',8314), Handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    print(SITE,flush=True)
    ThreadingHTTPServer(('127.0.0.1',8313),Handler).serve_forever()
