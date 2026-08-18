"""
Smart Warehouse Operations & Decision Engine Platform - Local Web Server
Runs a clean, zero-dependency HTTP server with correct MIME types for ES6 modules and CSS.
"""
import http.server
import socketserver
import os
import sys

PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class SmartWarehouseHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def guess_type(self, path):
        if path.endswith('.js') or path.endswith('.mjs'):
            return 'application/javascript'
        if path.endswith('.css'):
            return 'text/css'
        if path.endswith('.svg'):
            return 'image/svg+xml'
        if path.endswith('.json'):
            return 'application/json'
        return super().guess_type(path)

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        super().end_headers()

def run_server():
    port = PORT
    for attempt in range(5):
        try:
            socketserver.TCPServer.allow_reuse_address = True
            with socketserver.TCPServer(("", port), SmartWarehouseHTTPRequestHandler) as httpd:
                print(f"Server active at: http://localhost:{port}")
                sys.stdout.flush()
                httpd.serve_forever()
        except OSError as e:
            if "Address already in use" in str(e) or "Only one usage" in str(e) or e.errno == 10048 or e.errno == 48:
                port += 1
            else:
                raise e

if __name__ == '__main__':
    run_server()
