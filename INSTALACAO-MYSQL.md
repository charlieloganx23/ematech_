# 🚀 GUIA DE INSTALAÇÃO - BACKEND MYSQL

## Sistema EMATECH - Coleta de Dados EMATER-RO

**Data:** 12/11/2025  
**Versão:** 1.0.0  
**Status:** ✅ API Completa + MySQL

---

## ✅ PRÉ-REQUISITOS

- [x] XAMPP instalado e funcionando
- [x] Apache rodando na porta 80
- [x] MySQL rodando na porta 3306
- [x] Arquivos do sistema em `C:\xampp\htdocs\ematech\`

---

## 📋 ETAPA 1: CRIAR O BANCO DE DADOS

### 1.1 Abrir phpMyAdmin

1. No navegador, acesse: `http://localhost/phpmyadmin`
2. Faça login (usuário padrão: `root`, sem senha)

### 1.2 Criar o Banco

**Opção A: Via Interface**

1. Clique em "Novo" no menu lateral
2. Nome do banco: `ematech_db`
3. Cotejamento: `utf8mb4_unicode_ci`
4. Clique em "Criar"

**Opção B: Via SQL**

1. Clique na aba "SQL"
2. Cole este comando:

```sql
CREATE DATABASE IF NOT EXISTS ematech_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;
```

3. Clique em "Executar"

---

## 📋 ETAPA 2: EXECUTAR O SCRIPT SQL

### 2.1 Importar via Interface

1. Selecione o banco `ematech_db` no menu lateral
2. Clique na aba "Importar"
3. Clique em "Escolher arquivo"
4. Selecione: `C:\xampp\htdocs\ematech\database\setup.sql`
5. Clique em "Importar"

### 2.2 Importar via SQL (Alternativa)

1. Selecione o banco `ematech_db`
2. Clique na aba "SQL"
3. Abra o arquivo `database/setup.sql` no Bloco de Notas
4. Copie TODO o conteúdo
5. Cole na área de texto do phpMyAdmin
6. Clique em "Executar"

### 2.3 Verificar Instalação

Após importar, você deve ver:

**Tabelas criadas (4):**
- ✅ `formularios` - Dados principais dos formulários
- ✅ `formulario_fotos` - Fotos em base64
- ✅ `sync_log` - Log de sincronizações
- ✅ `config` - Configurações do sistema

**Views criadas (2):**
- ✅ `vw_formularios_resumo` - Resumo dos formulários
- ✅ `vw_estatisticas_municipio` - Estatísticas por município

**Procedures criadas (2):**
- ✅ `sp_buscar_por_protocolo` - Busca por protocolo
- ✅ `sp_estatisticas_gerais` - Estatísticas gerais

---

## 📋 ETAPA 3: TESTAR A API

### 3.1 Testar Conexão

Acesse no navegador:

```
http://localhost/ematech/test-db.php
```

**Resultado esperado:**
- ✅ Conexão Estabelecida com Sucesso!
- 📊 Mostra 4 tabelas
- ✏️ Teste de escrita OK

### 3.2 Testar Endpoints da API

**1. Estatísticas:**
```
http://localhost/ematech/api/estatisticas.php
```

**2. Listar formulários:**
```
http://localhost/ematech/api/listar.php
```

**3. Listar com filtros:**
```
http://localhost/ematech/api/listar.php?municipio=Porto%20Velho&status=completo
```

**Resultado esperado:**
```json
{
  "success": true,
  "message": "...",
  "data": { ... }
}
```

---

## 📋 ETAPA 4: COPIAR ARQUIVOS ATUALIZADOS

### 4.1 Copiar sync.js Atualizado

O arquivo `sync.js` foi modificado para usar a API PHP:

1. Copie o arquivo: `sync.js` (do workspace)
2. Para: `C:\xampp\htdocs\ematech\sync.js`
3. **Sobrescreva** o arquivo antigo

### 4.2 Verificar estrutura de pastas

Sua pasta deve estar assim:

```
C:\xampp\htdocs\ematech\
├── index.html
├── admin.html
├── relatorios.html
├── script.js
├── sync.js          ← ATUALIZADO
├── db.js
├── styles.css
├── service-worker.js
├── manifest.json
├── test-db.php
├── api/             ← NOVA PASTA
│   ├── config.php
│   ├── sync.php
│   ├── listar.php
│   ├── buscar.php
│   ├── foto.php
│   └── estatisticas.php
├── database/        ← NOVA PASTA
│   └── setup.sql
└── logs/            ← SERÁ CRIADA AUTOMATICAMENTE
    └── error.log
```

---

## 📋 ETAPA 5: TESTAR SINCRONIZAÇÃO COMPLETA

### 5.1 Abrir o Formulário

Acesse no navegador:
```
http://localhost/ematech/
```

### 5.2 Preencher um Formulário de Teste

1. Clique em "Novo Formulário"
2. Preencha o Módulo I
3. Capture o GPS (funciona em localhost)
4. Adicione uma foto (funciona em localhost)
5. Preencha os demais módulos
6. Clique em "Finalizar e Enviar"

### 5.3 Sincronizar com MySQL

1. Clique no botão "🔄 Sincronizar" no canto superior direito
2. Aguarde a mensagem: "Sincronização concluída com sucesso!"

### 5.4 Verificar no MySQL

1. Acesse phpMyAdmin: `http://localhost/phpmyadmin`
2. Selecione o banco `ematech_db`
3. Clique na tabela `formularios`
4. Clique em "Navegar"
5. **Você deve ver o formulário cadastrado!**

### 5.5 Verificar as Fotos

1. Clique na tabela `formulario_fotos`
2. Clique em "Navegar"
3. **Você deve ver as fotos em base64!**

---

## 📋 ETAPA 6: CONFIGURAÇÕES DE SEGURANÇA (PRODUÇÃO)

### 6.1 Alterar Senhas MySQL

No phpMyAdmin:

```sql
ALTER USER 'root'@'localhost' IDENTIFIED BY 'SUA_SENHA_FORTE';
FLUSH PRIVILEGES;
```

### 6.2 Atualizar config.php

Edite: `C:\xampp\htdocs\ematech\api\config.php`

```php
define('DB_PASS', 'SUA_SENHA_FORTE');  // Alterar senha
define('DEBUG_MODE', false);            // Desabilitar debug
```

### 6.3 Criar Usuário MySQL Específico

No phpMyAdmin:

```sql
-- Criar usuário específico
CREATE USER 'ematech_user'@'localhost' IDENTIFIED BY 'senha_forte_123';

-- Dar permissões apenas no banco ematech_db
GRANT SELECT, INSERT, UPDATE, DELETE ON ematech_db.* TO 'ematech_user'@'localhost';
FLUSH PRIVILEGES;
```

Depois atualize `api/config.php`:

```php
define('DB_USER', 'ematech_user');
define('DB_PASS', 'senha_forte_123');
```

---

## 📊 ENDPOINTS DA API

### POST /api/sync.php
**Sincronizar formulário**

**Request:**
```json
{
  "protocolo": "EMATER-2025-0001",
  "timestamp_inicio": "2025-11-12 10:00:00",
  "timestamp_fim": "2025-11-12 10:35:00",
  "municipio": "Porto Velho",
  "latitude": -8.761944,
  "longitude": -63.904167,
  "respostas": { ... },
  "fotos": [ ... ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Formulário salvo com sucesso",
  "data": {
    "formulario_id": 1,
    "protocolo": "EMATER-2025-0001",
    "total_fotos": 3,
    "acao": "insert"
  }
}
```

### GET /api/listar.php
**Listar formulários**

**Parâmetros:**
- `municipio` (opcional)
- `status` (opcional): completo, recusado, inelegivel
- `data_inicio` (opcional): YYYY-MM-DD
- `data_fim` (opcional): YYYY-MM-DD
- `limit` (opcional, padrão: 100)
- `offset` (opcional, padrão: 0)

**Exemplo:**
```
GET /api/listar.php?municipio=Porto%20Velho&limit=20
```

### GET /api/buscar.php
**Buscar formulário específico**

**Parâmetros:**
- `protocolo` (obrigatório): EMATER-AAAA-NNNN

**Exemplo:**
```
GET /api/buscar.php?protocolo=EMATER-2025-0001
```

### GET /api/foto.php
**Buscar foto completa com base64**

**Parâmetros:**
- `id` (obrigatório): ID da foto

**Exemplo:**
```
GET /api/foto.php?id=123
```

### GET /api/estatisticas.php
**Estatísticas gerais**

**Response:**
```json
{
  "success": true,
  "data": {
    "gerais": {
      "total_formularios": 150,
      "completos": 145,
      "recusados": 3,
      "total_municipios": 12,
      "duracao_media_minutos": 28.5
    },
    "por_municipio": [ ... ],
    "timeline_30_dias": [ ... ]
  }
}
```

---

## 🔧 TROUBLESHOOTING

### Erro: "HTTP 404 - Arquivo não encontrado"

**Causa:** Apache não está rodando ou pasta está errada

**Solução:**
1. Abra o XAMPP Control Panel
2. Verifique se Apache está "Running" (verde)
3. Confirme que os arquivos estão em `C:\xampp\htdocs\ematech\`

### Erro: "Access denied for user 'root'@'localhost'"

**Causa:** Senha do MySQL incorreta

**Solução:**
1. Edite `api/config.php`
2. Verifique a senha em `define('DB_PASS', '');`
3. Senha padrão do XAMPP é vazia

### Erro: "Unknown database 'ematech_db'"

**Causa:** Banco não foi criado

**Solução:**
1. Acesse phpMyAdmin
2. Execute: `CREATE DATABASE ematech_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
3. Execute o script `database/setup.sql`

### Erro: "CORS policy blocked"

**Causa:** Requisição de origem diferente

**Solução:**
- Sempre acesse via `http://localhost/ematech/`
- Não use IP direto ou `file://`

### Formulários não aparecem no MySQL

**Causa:** Sincronização não foi executada

**Solução:**
1. Abra o Console do navegador (F12)
2. Verifique se há erros
3. Clique em "🔄 Sincronizar" manualmente
4. Verifique a fila: Badge vermelho mostra quantos pendentes

---

## ✅ CHECKLIST FINAL

- [ ] XAMPP instalado e rodando
- [ ] Banco `ematech_db` criado
- [ ] Script SQL executado (4 tabelas criadas)
- [ ] test-db.php mostra "✅ Conexão Estabelecida"
- [ ] Pasta `api/` criada com 6 arquivos PHP
- [ ] Pasta `database/` criada com setup.sql
- [ ] Arquivo `sync.js` atualizado e copiado
- [ ] Formulário abre em `http://localhost/ematech/`
- [ ] Teste de sincronização funcionou
- [ ] Dados aparecem no phpMyAdmin

---

## 📞 PRÓXIMOS PASSOS

Após a instalação completa:

1. **Testar em tablet** conectado na mesma rede
   - Descobrir IP do computador: `ipconfig` no PowerShell
   - Acessar: `http://IP_DO_PC/ematech/`

2. **Configurar backup automático** do MySQL
   - Usar phpMyAdmin → Exportar
   - Agendar backup diário

3. **Monitorar logs** de erros
   - Verificar: `C:\xampp\htdocs\ematech\logs\error.log`

4. **Criar usuários** para tablets
   - Implementar autenticação (fase 2)

---

## 📝 SUPORTE

**Arquivos criados:**
- `database/setup.sql` - Script de criação das tabelas
- `api/config.php` - Configuração do banco
- `api/sync.php` - Endpoint de sincronização
- `api/listar.php` - Endpoint de listagem
- `api/buscar.php` - Endpoint de busca
- `api/foto.php` - Endpoint de fotos
- `api/estatisticas.php` - Endpoint de estatísticas
- `test-db.php` - Página de teste de conexão

**Logs:**
- `logs/error.log` - Erros da API (criado automaticamente)

---

**Sistema pronto para produção! 🎉**
