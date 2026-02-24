#!/usr/bin/env python3
"""
Server locale per l'applicazione Gestione Orari Dipendenti
Avvia con: python server.py
"""

import http.server
import socketserver
import json
import os
from urllib.parse import parse_qs, urlparse

PORT = 8087

class CustomHandler(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        """Gestisce il salvataggio dei file JSON"""
        if self.path == '/save':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
                filename = data.get('filename', 'orario.json')
                content = data.get('content', {})
                
                # Salva nella cartella tables
                filepath = os.path.join('tables', filename)
                with open(filepath, 'w', encoding='utf-8') as f:
                    json.dump(content, f, indent=4, ensure_ascii=False)
                
                # Risposta di successo
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(json.dumps({'success': True, 'message': f'File {filename} salvato'}).encode())
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'success': False, 'error': str(e)}).encode())
        
        elif self.path == '/copy':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
                source_filename = data.get('sourceFilename', '')
                target_filename = data.get('targetFilename', '')
                content = data.get('content', {})
                
                # Salva il file con il nuovo nome nella cartella tables
                target_filepath = os.path.join('tables', target_filename)
                with open(target_filepath, 'w', encoding='utf-8') as f:
                    json.dump(content, f, indent=4, ensure_ascii=False)
                
                # Risposta di successo
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(json.dumps({'success': True, 'message': f'Dati copiati da {source_filename} a {target_filename}'}).encode())
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'success': False, 'error': str(e)}).encode())
        
        elif self.path == '/copy-file':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
                source_filename = data.get('sourceFile', '')
                target_filename = data.get('targetFile', '')
                
                # Leggi il file sorgente
                source_filepath = os.path.join('tables', source_filename)
                with open(source_filepath, 'r', encoding='utf-8') as f:
                    content = json.load(f)
                
                # Scrivi il file di destinazione
                target_filepath = os.path.join('tables', target_filename)
                with open(target_filepath, 'w', encoding='utf-8') as f:
                    json.dump(content, f, indent=4, ensure_ascii=False)
                
                # Risposta di successo
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(json.dumps({'success': True, 'message': f'File copiato da {source_filename} a {target_filename}'}).encode())
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'success': False, 'error': str(e)}).encode())
        
        else:
            self.send_error(404)
    
    def do_OPTIONS(self):
        """Gestisce le richieste OPTIONS per CORS"""
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

if __name__ == '__main__':
    with socketserver.TCPServer(("", PORT), CustomHandler) as httpd:
        print(f"Server avviato su http://localhost:{PORT}")
        print(f"Apri il browser su: http://localhost:{PORT}")
        print("Premi CTRL+C per fermare il server")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer fermato")
