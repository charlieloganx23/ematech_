-- ================================================
-- SCRIPT SEGURO: Adicionar Colunas (ignora duplicadas)
-- Database: ematech_db
-- Tabela: formularios
-- Data: 13/11/2025
-- ================================================

USE ematech_db;

SET FOREIGN_KEY_CHECKS = 0;

-- ================================================
-- MÓDULO II: Perfil & Exposição ao Serviço
-- ================================================

-- Remover colunas se existirem (para recriar)
SET @sql = 'ALTER TABLE formularios DROP COLUMN IF EXISTS sistema_produtivo';
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = 'ALTER TABLE formularios DROP COLUMN IF EXISTS sistema_produtivo_outro';
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = 'ALTER TABLE formularios DROP COLUMN IF EXISTS area_produtiva';
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = 'ALTER TABLE formularios DROP COLUMN IF EXISTS tempo_atendimento';
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = 'ALTER TABLE formularios DROP COLUMN IF EXISTS organizacao_coletiva';
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = 'ALTER TABLE formularios DROP COLUMN IF EXISTS publicos_prioritarios';
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = 'ALTER TABLE formularios DROP COLUMN IF EXISTS canais_comercializacao';
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = 'ALTER TABLE formularios DROP COLUMN IF EXISTS canais_comercializacao_outros';
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = 'ALTER TABLE formularios DROP COLUMN IF EXISTS documentacao';
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = 'ALTER TABLE formularios DROP COLUMN IF EXISTS mudanca_producao';
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = 'ALTER TABLE formularios DROP COLUMN IF EXISTS mudanca_qualidade';
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = 'ALTER TABLE formularios DROP COLUMN IF EXISTS mudanca_vendas';
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Adicionar colunas Módulo II
ALTER TABLE formularios
ADD COLUMN sistema_produtivo VARCHAR(50) NULL COMMENT 'Q5: Sistema produtivo principal',
ADD COLUMN sistema_produtivo_outro VARCHAR(200) NULL COMMENT 'Q5: Especificação outro',
ADD COLUMN area_produtiva VARCHAR(20) NULL COMMENT 'Q6: Área produtiva (ha)',
ADD COLUMN tempo_atendimento VARCHAR(20) NULL COMMENT 'Q7: Tempo atendimento EMATER',
ADD COLUMN organizacao_coletiva VARCHAR(50) NULL COMMENT 'Q8: Organização coletiva',
ADD COLUMN publicos_prioritarios TEXT NULL COMMENT 'Q9: Públicos prioritários (JSON)',
ADD COLUMN canais_comercializacao TEXT NULL COMMENT 'Q10: Canais comercialização (JSON)',
ADD COLUMN canais_comercializacao_outros VARCHAR(200) NULL COMMENT 'Q10: Outros canais',
ADD COLUMN documentacao TEXT NULL COMMENT 'Q11: Documentação (JSON)',
ADD COLUMN mudanca_producao VARCHAR(20) NULL COMMENT 'Q12a: Mudança produção',
ADD COLUMN mudanca_qualidade VARCHAR(20) NULL COMMENT 'Q12b: Mudança qualidade',
ADD COLUMN mudanca_vendas VARCHAR(20) NULL COMMENT 'Q12c: Mudança vendas';

-- ================================================
-- MÓDULO III-A: Práticas Sustentáveis
-- ================================================

ALTER TABLE formularios
ADD COLUMN a1_pratica_sustentavel ENUM('sim','nao') NULL COMMENT 'Adotou prática?',
ADD COLUMN a2_praticas TEXT NULL COMMENT 'Práticas (JSON)',
ADD COLUMN a3_ano_inicio VARCHAR(4) NULL COMMENT 'Ano início',
ADD COLUMN a4_contribuicao_emater VARCHAR(10) NULL COMMENT 'Nota EMATER (1-5)',
ADD COLUMN a5_motivo_nao_adocao TEXT NULL COMMENT 'Motivos não adoção (JSON)',
ADD COLUMN a6_produtividade_antes DECIMAL(10,2) NULL COMMENT 'Produtividade antes',
ADD COLUMN a6_produtividade_antes_ns ENUM('sim') NULL COMMENT 'NS produtividade antes',
ADD COLUMN a6_produtividade_atual DECIMAL(10,2) NULL COMMENT 'Produtividade atual',
ADD COLUMN a6_produtividade_atual_ns ENUM('sim') NULL COMMENT 'NS produtividade atual',
ADD COLUMN a7_renda_antes VARCHAR(20) NULL COMMENT 'Renda antes',
ADD COLUMN a7_renda_atual VARCHAR(20) NULL COMMENT 'Renda atual',
ADD COLUMN a8_condicoes_trabalho VARCHAR(10) NULL COMMENT 'Nota condições (1-5)',
ADD COLUMN a9_atribui_emater VARCHAR(10) NULL COMMENT 'Nota atribuição (1-5)',
ADD COLUMN a10_reducao_perdas ENUM('sim','nao') NULL COMMENT 'Redução perdas?',
ADD COLUMN a10_estimativa_reducao VARCHAR(10) NULL COMMENT '% redução',
ADD COLUMN a11_agregacao_valor ENUM('sim','nao') NULL COMMENT 'Agregação valor?',
ADD COLUMN a11_tipos_agregacao TEXT NULL COMMENT 'Tipos agregação (JSON)',
ADD COLUMN a12_efeito_preco VARCHAR(20) NULL COMMENT 'Efeito preço',
ADD COLUMN a13_insercao_mercados TEXT NULL COMMENT 'Mercados (JSON)',
ADD COLUMN a14_dificuldades TEXT NULL COMMENT 'Dificuldades (JSON)',
ADD COLUMN a15_satisfacao_geral VARCHAR(10) NULL COMMENT 'Satisfação (1-5)';

-- ================================================
-- MÓDULO III-B: Públicos Prioritários
-- ================================================

ALTER TABLE formularios
ADD COLUMN b1_mudou_percepcao ENUM('sim','nao') NULL COMMENT 'Mudou percepção?',
ADD COLUMN b2_acesso_politicas TEXT NULL COMMENT 'Políticas públicas (JSON)',
ADD COLUMN b3_apoio_politicas ENUM('sim','nao') NULL COMMENT 'EMATER apoiou?',
ADD COLUMN b3_como_apoio TEXT NULL COMMENT 'Como apoiou (JSON)';

-- ================================================
-- MÓDULO IV: Ponte Intermediação
-- ================================================

ALTER TABLE formularios
ADD COLUMN c1_servicos_buscados TEXT NULL COMMENT 'Serviços (JSON)',
ADD COLUMN c2_encaminhamento_formal ENUM('sim','nao') NULL COMMENT 'Encaminhamento formal?',
ADD COLUMN c3_intermediacao ENUM('sim','nao') NULL COMMENT 'EMATER intermediou?',
ADD COLUMN c4_acompanhamento VARCHAR(10) NULL COMMENT 'Nota acompanhamento (1-5)',
ADD COLUMN c5_sem_emater VARCHAR(10) NULL COMMENT 'Nota sem EMATER (1-5)',
ADD COLUMN c6_mecanismos TEXT NULL COMMENT 'Mecanismos contato (JSON)',
ADD COLUMN c7_tempo_atendimento_ponte VARCHAR(30) NULL COMMENT 'Tempo resposta',
ADD COLUMN c8_apoio_pendencias TEXT NULL COMMENT 'Apoio pendências (JSON)',
ADD COLUMN c9_clareza_papeis VARCHAR(10) NULL COMMENT 'Nota clareza (1-5)',
ADD COLUMN c10_mensagens_divergentes VARCHAR(20) NULL COMMENT 'Freq. divergências',
ADD COLUMN c11_material_roteiro ENUM('sim','nao') NULL COMMENT 'Recebeu material?',
ADD COLUMN c12_resultados TEXT NULL COMMENT 'Resultados (JSON)',
ADD COLUMN c13_satisfacao_ponte VARCHAR(10) NULL COMMENT 'Satisfação (1-5)';

-- ================================================
-- MÓDULO III-D: Complementar Leite
-- ================================================

ALTER TABLE formularios
ADD COLUMN d1_desempenho_tecnico DECIMAL(10,2) NULL COMMENT 'L/vaca/dia',
ADD COLUMN d2_custo_producao DECIMAL(10,2) NULL COMMENT 'R$/litro',
ADD COLUMN d3_preco_leite DECIMAL(10,2) NULL COMMENT 'R$/litro',
ADD COLUMN d4_qualidade_antes VARCHAR(20) NULL COMMENT 'Qualidade antes',
ADD COLUMN d4_qualidade_atual VARCHAR(20) NULL COMMENT 'Qualidade atual',
ADD COLUMN d5_participou_foruns ENUM('sim','nao') NULL COMMENT 'Participou fóruns?',
ADD COLUMN d6_beneficios_foruns TEXT NULL COMMENT 'Benefícios (JSON)',
ADD COLUMN d7_sugestoes_melhorias TEXT NULL COMMENT 'Sugestões';

-- ================================================
-- MÓDULO V: Encerramento
-- ================================================

ALTER TABLE formularios
ADD COLUMN e1_autoriza_contato ENUM('sim','nao') NULL COMMENT 'Autoriza contato?',
ADD COLUMN e2_telefone_contato VARCHAR(20) NULL COMMENT 'Telefone',
ADD COLUMN e2_email_contato VARCHAR(100) NULL COMMENT 'E-mail',
ADD COLUMN e3_nome_aplicador VARCHAR(100) NULL COMMENT 'Nome aplicador';

-- ================================================
-- ÍNDICES
-- ================================================

CREATE INDEX IF NOT EXISTS idx_sistema_produtivo ON formularios(sistema_produtivo);
CREATE INDEX IF NOT EXISTS idx_area_produtiva ON formularios(area_produtiva);
CREATE INDEX IF NOT EXISTS idx_mudanca_producao ON formularios(mudanca_producao);
CREATE INDEX IF NOT EXISTS idx_a1_pratica_sustentavel ON formularios(a1_pratica_sustentavel);

SET FOREIGN_KEY_CHECKS = 1;

-- Verificação
SELECT COUNT(*) as total_colunas FROM information_schema.COLUMNS 
WHERE TABLE_SCHEMA = 'ematech_db' AND TABLE_NAME = 'formularios';
