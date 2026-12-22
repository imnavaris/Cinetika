#!/usr/bin/env python3
import http.server

HOSTS_VALIDOS = ('localhost', '127.0.0.1', '[::1]')
BLOQUEADOS = ('node_modules', '__pycache__', 'old')

class Handler(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        host = self.headers.get('Host', '').rsplit(':', 1)[0]
        if host not in HOSTS_VALIDOS:
            self.send_error(403)
            return None
        partes = [p for p in self.path.split('?')[0].split('/') if p]
        if any(p.startswith('.') or p in BLOQUEADOS for p in partes):
            self.send_error(403)
            return None
        return super().send_head()

    def end_headers(self):
        self.send_header('Service-Worker-Allowed', '/')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'DENY')
        self.send_header('Content-Security-Policy', "frame-ancestors 'none'")
        super().end_headers()

if __name__ == '__main__':
    import sys
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    http.server.ThreadingHTTPServer(('127.0.0.1', port), Handler).serve_forever()