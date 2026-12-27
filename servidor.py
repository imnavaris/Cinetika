#!/usr/bin/env python3
import http.server
from urllib.parse import unquote, urlsplit

HOSTS_VALIDOS = ('localhost', '127.0.0.1', '::1')
BLOQUEADOS = ('node_modules', '__pycache__', 'old')


class Handler(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        host = urlsplit('//' + self.headers.get('Host', '')).hostname or ''
        if host not in HOSTS_VALIDOS:
            self.send_error(403)
            return None
        try:
            ruta = unquote(urlsplit(self.path).path)
        except ValueError:
            self.send_error(403)
            return None
        partes = [p for p in ruta.split('/') if p]
        if any(p.startswith('.') or p in BLOQUEADOS for p in partes):
            self.send_error(403)
            return None
        return super().send_head()

    def list_directory(self, path):
        self.send_error(403)
        return None

    def end_headers(self):
        self.send_header('Service-Worker-Allowed', '/')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'DENY')
        self.send_header('Content-Security-Policy', "frame-ancestors 'none'")
        super().end_headers()


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128
    allow_reuse_address = True


if __name__ == '__main__':
    import sys
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    Server(('127.0.0.1', port), Handler).serve_forever()
