# =====================================================
# SCRIPT DE INSTALAÇÃO AUTOMÁTICA - BACKEND MYSQL
# Sistema EMATECH - EMATER-RO
# Data: 12/11/2025
# =====================================================

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " EMATECH - Instalação Backend MySQL" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se está rodando como Administrador
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "⚠️  AVISO: Execute este script como Administrador para melhores resultados" -ForegroundColor Yellow
    Write-Host ""
}

# =====================================================
# ETAPA 1: Verificar XAMPP
# =====================================================

Write-Host "🔍 ETAPA 1: Verificando instalação do XAMPP..." -ForegroundColor Yellow
Write-Host ""

$xamppPath = "C:\xampp"
$apachePath = "$xamppPath\apache\bin\httpd.exe"
$mysqlPath = "$xamppPath\mysql\bin\mysql.exe"

if (-not (Test-Path $xamppPath)) {
    Write-Host "❌ XAMPP não encontrado em C:\xampp" -ForegroundColor Red
    Write-Host "   Instale o XAMPP primeiro: https://www.apachefriends.org/" -ForegroundColor Red
    Write-Host ""
    Read-Host "Pressione ENTER para sair"
    exit 1
}

Write-Host "✅ XAMPP encontrado em: $xamppPath" -ForegroundColor Green

# Verificar se Apache está rodando
$apacheRunning = Get-Process -Name "httpd" -ErrorAction SilentlyContinue
if ($apacheRunning) {
    Write-Host "✅ Apache está rodando" -ForegroundColor Green
} else {
    Write-Host "⚠️  Apache não está rodando" -ForegroundColor Yellow
    Write-Host "   Abra o XAMPP Control Panel e inicie o Apache" -ForegroundColor Yellow
}

# Verificar se MySQL está rodando
$mysqlRunning = Get-Process -Name "mysqld" -ErrorAction SilentlyContinue
if ($mysqlRunning) {
    Write-Host "✅ MySQL está rodando" -ForegroundColor Green
} else {
    Write-Host "⚠️  MySQL não está rodando" -ForegroundColor Yellow
    Write-Host "   Abra o XAMPP Control Panel e inicie o MySQL" -ForegroundColor Yellow
}

Write-Host ""

# =====================================================
# ETAPA 2: Copiar arquivos
# =====================================================

Write-Host "📁 ETAPA 2: Copiando arquivos para htdocs..." -ForegroundColor Yellow
Write-Host ""

$destino = "$xamppPath\htdocs\ematech"
$origem = Get-Location

# Criar pasta de destino
if (-not (Test-Path $destino)) {
    New-Item -ItemType Directory -Path $destino -Force | Out-Null
    Write-Host "✅ Pasta criada: $destino" -ForegroundColor Green
} else {
    Write-Host "ℹ️  Pasta já existe: $destino" -ForegroundColor Cyan
}

# Arquivos principais
$arquivos = @(
    "index.html",
    "admin.html",
    "relatorios.html",
    "script.js",
    "sync.js",
    "db.js",
    "relatorios.js",
    "styles.css",
    "service-worker.js",
    "manifest.json",
    "test-db.php"
)

Write-Host "Copiando arquivos principais..." -ForegroundColor Cyan
foreach ($arquivo in $arquivos) {
    if (Test-Path $arquivo) {
        Copy-Item $arquivo $destino -Force
        Write-Host "  ✓ $arquivo" -ForegroundColor Gray
    } else {
        Write-Host "  ⚠️  $arquivo não encontrado" -ForegroundColor Yellow
    }
}

# Copiar pasta API
if (Test-Path "api") {
    Copy-Item "api" $destino -Recurse -Force
    Write-Host "  ✓ api/" -ForegroundColor Gray
} else {
    Write-Host "  ⚠️  Pasta api/ não encontrada" -ForegroundColor Yellow
}

# Copiar pasta database
if (Test-Path "database") {
    Copy-Item "database" $destino -Recurse -Force
    Write-Host "  ✓ database/" -ForegroundColor Gray
} else {
    Write-Host "  ⚠️  Pasta database/ não encontrada" -ForegroundColor Yellow
}

# Criar pasta logs
$logsPath = "$destino\logs"
if (-not (Test-Path $logsPath)) {
    New-Item -ItemType Directory -Path $logsPath -Force | Out-Null
    Write-Host "  ✓ logs/ (criada)" -ForegroundColor Gray
}

Write-Host ""
Write-Host "✅ Arquivos copiados com sucesso!" -ForegroundColor Green
Write-Host ""

# =====================================================
# ETAPA 3: Criar banco de dados
# =====================================================

Write-Host "🗄️  ETAPA 3: Criando banco de dados MySQL..." -ForegroundColor Yellow
Write-Host ""

# Perguntar senha do MySQL
Write-Host "Digite a senha do MySQL root (padrão XAMPP: vazia, aperte ENTER):" -ForegroundColor Cyan
$senhaMySQL = Read-Host -AsSecureString
$senhaMySQLTexto = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($senhaMySQL))

if ($senhaMySQLTexto -eq "") {
    $cmdMySQL = "$mysqlPath -u root -e"
} else {
    $cmdMySQL = "$mysqlPath -u root -p$senhaMySQLTexto -e"
}

# Criar banco
Write-Host "Criando banco ematech_db..." -ForegroundColor Cyan
$createDB = "CREATE DATABASE IF NOT EXISTS ematech_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

try {
    & $mysqlPath -u root --password=$senhaMySQLTexto -e $createDB 2>&1 | Out-Null
    Write-Host "✅ Banco ematech_db criado!" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Erro ao criar banco. Verifique a senha do MySQL." -ForegroundColor Yellow
    Write-Host "   Você pode criar manualmente no phpMyAdmin" -ForegroundColor Yellow
}

# Importar SQL
Write-Host "Importando estrutura de tabelas..." -ForegroundColor Cyan
$sqlFile = "$destino\database\setup.sql"

if (Test-Path $sqlFile) {
    try {
        & $mysqlPath -u root --password=$senhaMySQLTexto ematech_db < $sqlFile 2>&1 | Out-Null
        Write-Host "✅ Tabelas criadas com sucesso!" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  Erro ao importar SQL. Importe manualmente via phpMyAdmin" -ForegroundColor Yellow
    }
} else {
    Write-Host "⚠️  Arquivo setup.sql não encontrado" -ForegroundColor Yellow
}

Write-Host ""

# =====================================================
# ETAPA 4: Testes
# =====================================================

Write-Host "🧪 ETAPA 4: Testando instalação..." -ForegroundColor Yellow
Write-Host ""

# Testar se Apache responde
Write-Host "Testando Apache..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "http://localhost/" -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✅ Apache respondendo!" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Apache não está respondendo. Verifique o XAMPP Control Panel" -ForegroundColor Yellow
}

# Testar test-db.php
Write-Host "Testando conexão MySQL..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "http://localhost/ematech/test-db.php" -UseBasicParsing -TimeoutSec 10 -ErrorAction Stop
    if ($response.Content -match "Conexão Estabelecida") {
        Write-Host "✅ Conexão MySQL OK!" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Verifique a conexão acessando: http://localhost/ematech/test-db.php" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  Não foi possível testar. Acesse manualmente: http://localhost/ematech/test-db.php" -ForegroundColor Yellow
}

# Testar API
Write-Host "Testando API..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "http://localhost/ematech/api/estatisticas.php" -UseBasicParsing -TimeoutSec 10 -ErrorAction Stop
    $json = $response.Content | ConvertFrom-Json
    if ($json.success) {
        Write-Host "✅ API funcionando!" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  API pode não estar funcionando. Verifique os logs" -ForegroundColor Yellow
}

Write-Host ""

# =====================================================
# RESUMO FINAL
# =====================================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " INSTALAÇÃO CONCLUÍDA!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "📍 URLs de Acesso:" -ForegroundColor Yellow
Write-Host ""
Write-Host "   Formulário: http://localhost/ematech/" -ForegroundColor White
Write-Host "   Admin:      http://localhost/ematech/admin.html" -ForegroundColor White
Write-Host "   Relatórios: http://localhost/ematech/relatorios.html" -ForegroundColor White
Write-Host "   Teste DB:   http://localhost/ematech/test-db.php" -ForegroundColor White
Write-Host "   phpMyAdmin: http://localhost/phpmyadmin" -ForegroundColor White
Write-Host ""

Write-Host "📊 Banco de Dados:" -ForegroundColor Yellow
Write-Host ""
Write-Host "   Banco:   ematech_db" -ForegroundColor White
Write-Host "   Usuário: root" -ForegroundColor White
Write-Host "   Senha:   (vazia ou a que você definiu)" -ForegroundColor White
Write-Host ""

Write-Host "📚 Documentação:" -ForegroundColor Yellow
Write-Host ""
Write-Host "   INSTALACAO-MYSQL.md - Guia completo de instalação" -ForegroundColor White
Write-Host ""

Write-Host "🚀 Próximos Passos:" -ForegroundColor Yellow
Write-Host ""
Write-Host "   1. Acesse: http://localhost/ematech/test-db.php" -ForegroundColor White
Write-Host "   2. Confirme se mostra 4 tabelas criadas" -ForegroundColor White
Write-Host "   3. Teste preenchendo um formulário" -ForegroundColor White
Write-Host "   4. Clique em 'Sincronizar' e verifique no phpMyAdmin" -ForegroundColor White
Write-Host ""

Write-Host "⚠️  IMPORTANTE:" -ForegroundColor Red
Write-Host "   - Mantenha Apache e MySQL rodando no XAMPP" -ForegroundColor White
Write-Host "   - Sempre acesse via http://localhost/ematech/" -ForegroundColor White
Write-Host "   - Para tablets na rede, use: http://IP_DO_PC/ematech/" -ForegroundColor White
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Abrir navegador
$abrirNavegador = Read-Host "Deseja abrir o teste no navegador agora? (S/N)"
if ($abrirNavegador -eq "S" -or $abrirNavegador -eq "s") {
    Start-Process "http://localhost/ematech/test-db.php"
    Start-Sleep -Seconds 2
    Start-Process "http://localhost/ematech/"
}

Write-Host ""
Write-Host "Pressione ENTER para sair..." -ForegroundColor Gray
Read-Host
