"""Single process event relay and static host for a trusted home network."""
import json, os, queue, re, socket, threading, webbrowser
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, parse_qs
root=Path(__file__).resolve().parent/'public'
clients={}
lock=threading.Lock()
class Handler(SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def __init__(self,*args):
        super().__init__(*args,directory=str(root))
    def log_message(self,*args): pass
    def do_GET(self):
        path=urlsplit(self.path)
        if path.path=='/lan':
            ip=socket.gethostbyname(socket.gethostname()).encode()
            self.send_response(200)
            self.send_header('Content-Length',str(len(ip)))
            self.end_headers()
            self.wfile.write(ip)
            return
        if path.path=='/api/mode':
            self.send_response(200)
            self.send_header('Content-Length','5')
            self.end_headers()
            self.wfile.write(b'local')
            return
        if path.path!='/events': return super().do_GET()
        room=parse_qs(path.query).get('r',[''])[0]
        if not re.fullmatch('[a-zA-Z0-9_-]{8,64}',room):return self.send_error(400)
        q=queue.Queue(128)
        with lock:clients[q]=room
        try:
            self.send_response(200)
            self.send_header('Content-Type','text/event-stream')
            self.send_header('Cache-Control','no-cache')
            self.end_headers()
            self.wfile.write(b': ready\n\n')
            while True:
                try: data=q.get(timeout=10)
                except queue.Empty:data=b': ping\n\n'
                self.wfile.write(data)
        except OSError: pass
        finally:
            with lock: clients.pop(q,None)
    def do_POST(self):
        n=int(self.headers.get('Content-Length','0'))
        if self.path!='/send' or not 0<n<32768:return self.send_error(400)
        try:
            obj=json.loads(self.rfile.read(n))
            msg=b'data: '+json.dumps(obj).encode()+b'\n\n'
            room=obj['room']
        except (ValueError,TypeError,KeyError):return self.send_error(400)
        with lock:
            for q,name in clients.items():
                if name==room and not q.full():q.put_nowait(msg)
        self.send_response(204)
        self.end_headers()
if __name__=='__main__':
    port=int(os.getenv('PORT','8787'))
    server=ThreadingHTTPServer(('',port),Handler)
    url=f'http://localhost:{port}'
    print('Party room is running at',url,'\nKeep this window open. Press Ctrl+C to stop.')
    print('Open Invite in the game to get the room link.')
    if not os.getenv('NO_BROWSER'):webbrowser.open(url)
    try:server.serve_forever()
    except KeyboardInterrupt:server.server_close()
