#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Servidor HTTP Simples para Tablets - Ematech
Serve os arquivos da aplicacao para acesso via tablets na rede local
"""

import http.server
import socketserver
import socket
import os
import sys

# Configuracoes
PORTA = 8080
DIRETORIO = r"C:\xampp\htdocs\ematech"

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    """Handler customizado para servir arquivos com CORS habilitado"""
    
    def end_headers(self):
        # Habilitar CORS para permitir acesso de qualquer origem
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        super().end_headers()
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()
    
    def log_message(self, format, *args):
        """Log customizado com timestamp"""
        sys.stderr.write("%s - [%s] %s\n" %
                         (self.address_string(),
                          self.log_date_time_string(),
                          format % args))

def get_local_ip():
    """Obtem o IP local da maquina"""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except:
        return "127.0.0.1"

def main():
    # Mudar para o diretorio do Ematech
    if os.path.exists(DIRETORIO):
        os.chdir(DIRETORIO)
        print(f"Servindo arquivos de: {DIRETORIO}")
    else:
        print(f"ERRO: Diretorio nao encontrado: {DIRETORIO}")
        print("Certifique-se que o XAMPP esta instalado em C:\\xampp")
        sys.exit(1)
    
    # Obter IP local
    ip_local = get_local_ip()
    
    # Criar servidor
    with socketserver.TCPServer(("0.0.0.0", PORTA), CustomHTTPRequestHandler) as httpd:
        print("\n" + "=" * 70)
        print("  SERVIDOR HTTP PARA TABLETS - EMATECH")
        print("=" * 70)
        print(f"\nServidor iniciado com sucesso!")
        print(f"Porta: {PORTA}")
        print(f"IP Local: {ip_local}")
        print(f"\nURL PARA OS TABLETS:")
        print(f"\n  http://{ip_local}:{PORTA}/\n")
        print("=" * 70)
        print("\nInstrucoes para os tablets:")
        print("1. Conectar na mesma rede WiFi/Ethernet")
        print(f"2. Abrir navegador no tablet")
        print(f"3. Digitar: http://{ip_local}:{PORTA}/")
        print("4. O sistema Ematech vai abrir normalmente")
        print("\nPressione Ctrl+C para parar o servidor")
        print("=" * 70 + "\n")
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n\nServidor parado pelo usuario.")
            print("Para reiniciar, execute novamente este script.\n")

if __name__ == "__main__":
    main()
