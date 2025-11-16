#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import sys
import re

file_path = r'c:\Users\darkf\OneDrive\Documentos\ematech\script.js'

print("Lendo arquivo...")
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

print("Aplicando correções...")

# Substituições TODAS de uma vez
replacements = [
    ('Válue', 'value'),
    ('VálidateSection', 'validateSection'),
    ('isVálid', 'isValid'),
]

for old, new in replacements:
    count = content.count(old)
    if count > 0:
        content = content.replace(old, new)
        print(f"  {old} -> {new}: {count} substituições")

print("Salvando...")
with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("CONCLUÍDO!")
