-- ========================================
-- SETUP COMPLETO DO BANCO DE DADOS EMATECH
-- Criação da estrutura completa para todos os módulos do formulário
-- ========================================

-- IMPORTANTE: Execute este arquivo NO BANCO ematech_db
-- Se o banco não existir, crie primeiro com:
-- CREATE DATABASE ematech_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Forçar uso do banco correto
DROP DATABASE IF EXISTS ematech_db;
CREATE DATABASE ematech_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ematech_db;

-- ========================================
-- TABELA PRINCIPAL: formularios
-- ========================================
DROP TABLE IF EXISTS formulario_fotos;
DROP TABLE IF EXISTS formularios;

CREATE TABLE formularios (
    -- Chave primária e protocolo
    id INT AUTO_INCREMENT PRIMARY KEY,
    protocolo VARCHAR(50) UNIQUE NOT NULL,
    
    -- Timestamps e duração
    timestamp_inicio DATETIME NOT NULL,
    timestamp_fim DATETIME NOT NULL,
    duracao_minutos INT,
    
    -- ========================================
    -- MÓDULO I: IDENTIFICAÇÃO
    -- ========================================
    identificador_iniciais VARCHAR(10),
    id_propriedade_sigater VARCHAR(50),
    municipio VARCHAR(100),
    comunidade_localidade VARCHAR(100),
    atendimento_emater VARCHAR(10),
    consentimento VARCHAR(10),
    
    -- ========================================
    -- MÓDULO II: PERFIL E EXPOSIÇÃO
    -- ========================================
    sistema_produtivo VARCHAR(50),
    sistema_produtivo_outro VARCHAR(100),
    area_produtiva VARCHAR(20),
    tempo_atendimento VARCHAR(20),
    organizacao_coletiva VARCHAR(50),
    publicos_prioritarios TEXT,
    canais_comercializacao TEXT,
    canais_comercializacao_outros VARCHAR(200),
    documentacao TEXT,
    mudanca_producao VARCHAR(20),
    mudanca_qualidade VARCHAR(20),
    mudanca_vendas VARCHAR(20),
    
    -- ========================================
    -- MÓDULO III-A: PRÁTICAS SUSTENTÁVEIS
    -- ========================================
    a1_pratica_sustentavel VARCHAR(20),
    a2_praticas TEXT,
    a3_ano_inicio VARCHAR(10),
    a4_contribuicao_emater INT,
    a5_motivo_nao_adocao TEXT,
    a6_produtividade_antes DECIMAL(10,2),
    a6_produtividade_antes_ns VARCHAR(10),
    a6_produtividade_atual DECIMAL(10,2),
    a6_produtividade_atual_ns VARCHAR(10),
    a7_renda_antes VARCHAR(20),
    a7_renda_atual VARCHAR(20),
    a8_condicoes_trabalho INT,
    a9_atribui_emater INT,
    a10_reducao_perdas VARCHAR(20),
    a10_estimativa_reducao VARCHAR(20),
    a11_agregacao_valor VARCHAR(20),
    a11_tipos_agregacao TEXT,
    a12_efeito_preco VARCHAR(20),
    a13_insercao_mercados TEXT,
    a14_dificuldades TEXT,
    a15_satisfacao_geral INT,
    
    -- ========================================
    -- MÓDULO III-B: PÚBLICOS PRIORITÁRIOS
    -- ========================================
    b1_mudou_percepcao VARCHAR(20),
    b2_acesso_politicas TEXT,
    b3_apoio_politicas VARCHAR(20),
    b3_como_apoio TEXT,
    
    -- ========================================
    -- MÓDULO IV: ARTICULAÇÃO/PONTE
    -- ========================================
    c1_servicos_buscados TEXT,
    c2_encaminhamento_formal VARCHAR(20),
    c3_intermediacao VARCHAR(20),
    c4_acompanhamento INT,
    c5_sem_emater INT,
    c6_mecanismos TEXT,
    c7_tempo_atendimento VARCHAR(20),
    c8_apoio_pendencias TEXT,
    c9_clareza_papeis INT,
    c10_mensagens_divergentes VARCHAR(20),
    c11_material_roteiro VARCHAR(20),
    c12_resultados TEXT,
    c13_satisfacao_ponte INT,
    
    -- ========================================
    -- MÓDULO III-D: ACESSO A MERCADOS
    -- ========================================
    d1_orientacao_demanda VARCHAR(20),
    d2_tipo_informacao TEXT,
    d3_influencia_producao INT,
    d4_alerta_riscos VARCHAR(20),
    d5_coordenacao VARCHAR(20),
    d6_compreensao INT,
    d7_apl VARCHAR(20),
    d7_alinhamento_apl INT,
    d8_acoes_coletivas VARCHAR(20),
    d9_orientacao_canais VARCHAR(20),
    d10_apoio_documentacao TEXT,
    d11_venda_assistida TEXT,
    d12_dificuldades TEXT,
    d13_satisfacao_mercados INT,
    
    -- ========================================
    -- MÓDULO V: ENCERRAMENTO
    -- ========================================
    e1_autoriza_contato VARCHAR(20),
    e1_telefone_whatsapp VARCHAR(20),
    e2_email_contato VARCHAR(100),
    e3_nome_aplicador VARCHAR(100),
    
    -- ========================================
    -- GEOLOCALIZAÇÃO (GPS)
    -- ========================================
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    gps_precisao DECIMAL(10, 2),
    gps_altitude DECIMAL(10, 2),
    gps_timestamp DATETIME,
    
    -- ========================================
    -- BACKUP COMPLETO E METADADOS
    -- ========================================
    respostas_json TEXT,
    status VARCHAR(20) DEFAULT 'completo',
    codigo_encerramento VARCHAR(10),
    motivo_encerramento TEXT,
    
    -- Auditoria
    ip_origem VARCHAR(50),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Índices para performance
    INDEX idx_protocolo (protocolo),
    INDEX idx_municipio (municipio),
    INDEX idx_timestamp (timestamp_inicio),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- TABELA DE FOTOS
-- ========================================
CREATE TABLE formulario_fotos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    formulario_id INT NOT NULL,
    nome_arquivo VARCHAR(255),
    foto_base64 LONGTEXT,
    tamanho_bytes INT,
    foto_timestamp DATETIME,
    ordem INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (formulario_id) REFERENCES formularios(id) ON DELETE CASCADE,
    INDEX idx_formulario (formulario_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- TABELA DE LOGS DE SINCRONIZAÇÃO
-- ========================================
CREATE TABLE IF NOT EXISTS sync_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    formulario_id INT,
    protocolo VARCHAR(50),
    acao VARCHAR(20),
    status VARCHAR(20),
    erro_mensagem TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_protocolo (protocolo),
    INDEX idx_status (status),
    INDEX idx_data (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- TABELA DE LOGS DE ERROS
-- ========================================
CREATE TABLE IF NOT EXISTS error_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo VARCHAR(50),
    mensagem TEXT,
    detalhes TEXT,
    ip_origem VARCHAR(50),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_tipo (tipo),
    INDEX idx_data (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- VIEWS ÚTEIS PARA CONSULTAS
-- ========================================

-- View: Resumo de formulários
CREATE OR REPLACE VIEW vw_formularios_resumo AS
SELECT 
    id,
    protocolo,
    identificador_iniciais,
    municipio,
    timestamp_inicio,
    DATE_FORMAT(timestamp_inicio, '%d/%m/%Y %H:%i') as data_formatada,
    duracao_minutos,
    sistema_produtivo,
    status,
    created_at
FROM formularios
ORDER BY id DESC;

-- View: Estatísticas por município
CREATE OR REPLACE VIEW vw_estatisticas_municipio AS
SELECT 
    municipio,
    COUNT(*) as total_formularios,
    AVG(duracao_minutos) as duracao_media,
    COUNT(CASE WHEN a1_pratica_sustentavel = 'sim' THEN 1 END) as adotou_praticas,
    COUNT(CASE WHEN status = 'completo' THEN 1 END) as completos
FROM formularios
WHERE municipio IS NOT NULL
GROUP BY municipio
ORDER BY total_formularios DESC;

-- View: Públicos prioritários (expandido)
CREATE OR REPLACE VIEW vw_publicos_prioritarios AS
SELECT 
    id,
    protocolo,
    municipio,
    publicos_prioritarios,
    CASE 
        WHEN publicos_prioritarios LIKE '%mulher%' THEN 1 ELSE 0 
    END as tem_mulher,
    CASE 
        WHEN publicos_prioritarios LIKE '%jovem%' THEN 1 ELSE 0 
    END as tem_jovem,
    CASE 
        WHEN publicos_prioritarios LIKE '%assentado%' THEN 1 ELSE 0 
    END as tem_assentado,
    CASE 
        WHEN publicos_prioritarios LIKE '%tradicional%' THEN 1 ELSE 0 
    END as tem_tradicional
FROM formularios
WHERE publicos_prioritarios IS NOT NULL
  AND publicos_prioritarios NOT LIKE '%nenhum%'
  AND publicos_prioritarios NOT LIKE '%ns%';

-- ========================================
-- DADOS DE EXEMPLO (OPCIONAL)
-- ========================================
-- Descomente para inserir dados de teste
/*
INSERT INTO formularios (
    protocolo, timestamp_inicio, timestamp_fim, duracao_minutos,
    identificador_iniciais, municipio, consentimento, status
) VALUES (
    'EMATER-2025-0001',
    NOW() - INTERVAL 1 HOUR,
    NOW(),
    60,
    'TST',
    'Cacoal',
    'sim',
    'completo'
);
*/

-- ========================================
-- GRANTS E PERMISSÕES (se necessário)
-- ========================================
-- Descomente e ajuste o usuário conforme necessário
-- GRANT ALL PRIVILEGES ON ematech_db.* TO 'root'@'localhost';
-- FLUSH PRIVILEGES;

-- ========================================
-- MENSAGEM FINAL
-- ========================================
SELECT 'Setup completo! Banco de dados ematech_db criado com sucesso.' AS mensagem;
SELECT COUNT(*) as total_tabelas FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = 'ematech_db';
