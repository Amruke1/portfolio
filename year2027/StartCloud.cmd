@echo off
cd /d "%~dp0"
python -c "import http.server,webbrowser; server=http.server.ThreadingHTTPServer(('127.0.0.1',3000),http.server.SimpleHTTPRequestHandler); webbrowser.open('http://localhost:3000/'); server.serve_forever()"
