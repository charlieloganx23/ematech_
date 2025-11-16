-- ================================================
-- SCRIPT: Adicionar Colunas dos Módulos II, III, IV e V
-- Database: ematech_db
-- Tabela: formularios
-- Data: 13/11/2025
-- ================================================

USE ematech_db;

-- Desabilitar verificação de chaves estrangeiras temporariamente
SET FOREIGN_KEY_CHECKS = 0;

-- ================================================
-- MÓDULO II: Perfil & Exposição ao Serviço (Q5-Q10)
-- ================================================

ALTER TABLE `formularios`
ADD COLUMN `sistema_produtivo` VARCHAR(50) NULL COMMENT 'Q5: Sistema produtivo principal' AFTER `consentimento`,
ADD COLUMN `sistema_produtivo_outro` VARCHAR(200) NULL COMMENT 'Q5: Especificação se "outro"' AFTER `sistema_produtivo`,
ADD COLUMN `area_produtiva` VARCHAR(20) NULL COMMENT 'Q6: Faixa de área produtiva (ha)' AFTER `sistema_produtivo_outro`,
ADD COLUMN `tempo_atendimento` VARCHAR(20) NULL COMMENT 'Q7: Tempo de atendimento pela EMATER' AFTER `area_produtiva`,
ADD COLUMN `organizacao_coletiva` VARCHAR(50) NULL COMMENT 'Q8: Vínculo com organização coletiva' AFTER `tempo_atendimento`,
ADD COLUMN `publicos_prioritarios` TEXT NULL COMMENT 'Q9: Públicos prioritários (JSON array)' AFTER `organizacao_coletiva`,
ADD COLUMN `canais_comercializacao` TEXT NULL COMMENT 'Q10: Canais de comercialização (JSON array)' AFTER `publicos_prioritarios`,
ADD COLUMN `canais_comercializacao_outros` VARCHAR(200) NULL COMMENT 'Q10: Outros canais especificados' AFTER `canais_comercializacao`,
ADD COLUMN `documentacao` TEXT NULL COMMENT 'Q11: Documentação obtida (JSON array)' AFTER `canais_comercializacao_outros`,
ADD COLUMN `mudanca_producao` VARCHAR(20) NULL COMMENT 'Q12a: Mudança no volume de produção' AFTER `documentacao`,
ADD COLUMN `mudanca_qualidade` VARCHAR(20) NULL COMMENT 'Q12b: Mudança na qualidade' AFTER `mudanca_producao`,
ADD COLUMN `mudanca_vendas` VARCHAR(20) NULL COMMENT 'Q12c: Mudança no valor de vendas' AFTER `mudanca_qualidade`;

-- ================================================
-- MÓDULO III-A: Práticas Sustentáveis (Q1-Q15)
-- ================================================

ALTER TABLE `formularios`
ADD COLUMN `a1_pratica_sustentavel` ENUM('sim','nao') NULL COMMENT 'Adotou prática sustentável?' AFTER `mudanca_vendas`,
ADD COLUMN `a2_praticas` TEXT NULL COMMENT 'Práticas adotadas (JSON array)' AFTER `a1_pratica_sustentavel`,
ADD COLUMN `a3_ano_inicio` VARCHAR(4) NULL COMMENT 'Ano de início da prática' AFTER `a2_praticas`,
ADD COLUMN `a4_contribuicao_emater` VARCHAR(10) NULL COMMENT 'Nota contribuição EMATER (1-5)' AFTER `a3_ano_inicio`,
ADD COLUMN `a5_motivo_nao_adocao` TEXT NULL COMMENT 'Motivos de não adoção (JSON array)' AFTER `a4_contribuicao_emater`,
ADD COLUMN `a6_produtividade_antes` DECIMAL(10,2) NULL COMMENT 'Produtividade antes' AFTER `a5_motivo_nao_adocao`,
ADD COLUMN `a6_produtividade_antes_ns` ENUM('sim') NULL COMMENT 'Não sabe produtividade antes' AFTER `a6_produtividade_antes`,
ADD COLUMN `a6_produtividade_atual` DECIMAL(10,2) NULL COMMENT 'Produtividade atual' AFTER `a6_produtividade_antes_ns`,
ADD COLUMN `a6_produtividade_atual_ns` ENUM('sim') NULL COMMENT 'Não sabe produtividade atual' AFTER `a6_produtividade_atual`,
ADD COLUMN `a7_renda_antes` VARCHAR(20) NULL COMMENT 'Faixa de renda antes' AFTER `a6_produtividade_atual_ns`,
ADD COLUMN `a7_renda_atual` VARCHAR(20) NULL COMMENT 'Faixa de renda atual' AFTER `a7_renda_antes`,
ADD COLUMN `a8_condicoes_trabalho` VARCHAR(10) NULL COMMENT 'Nota condições trabalho (1-5)' AFTER `a7_renda_atual`,
ADD COLUMN `a9_atribui_emater` VARCHAR(10) NULL COMMENT 'Nota atribuição EMATER (1-5)' AFTER `a8_condicoes_trabalho`,
ADD COLUMN `a10_reducao_perdas` ENUM('sim','nao') NULL COMMENT 'Houve redução de perdas?' AFTER `a9_atribui_emater`,
ADD COLUMN `a10_estimativa_reducao` VARCHAR(10) NULL COMMENT 'Estimativa % redução' AFTER `a10_reducao_perdas`,
ADD COLUMN `a11_agregacao_valor` ENUM('sim','nao') NULL COMMENT 'Houve agregação de valor?' AFTER `a10_estimativa_reducao`,
ADD COLUMN `a11_tipos_agregacao` TEXT NULL COMMENT 'Tipos de agregação (JSON array)' AFTER `a11_agregacao_valor`,
ADD COLUMN `a12_efeito_preco` VARCHAR(20) NULL COMMENT 'Efeito sobre preço' AFTER `a11_tipos_agregacao`,
ADD COLUMN `a13_insercao_mercados` TEXT NULL COMMENT 'Mercados inseridos (JSON array)' AFTER `a12_efeito_preco`,
ADD COLUMN `a14_dificuldades` TEXT NULL COMMENT 'Dificuldades enfrentadas (JSON array)' AFTER `a13_insercao_mercados`,
ADD COLUMN `a15_satisfacao_geral` VARCHAR(10) NULL COMMENT 'Satisfação geral (1-5)' AFTER `a14_dificuldades`;

-- ================================================
-- MÓDULO III-B: Públicos Prioritários (B1-B3)
-- ================================================

ALTER TABLE `formularios`
ADD COLUMN `b1_mudou_percepcao` ENUM('sim','nao') NULL COMMENT 'Mudou percepção sobre atividade?' AFTER `a15_satisfacao_geral`,
ADD COLUMN `b2_acesso_politicas` TEXT NULL COMMENT 'Acesso a políticas públicas (JSON array)' AFTER `b1_mudou_percepcao`,
ADD COLUMN `b3_apoio_politicas` ENUM('sim','nao') NULL COMMENT 'EMATER apoiou acesso?' AFTER `b2_acesso_politicas`,
ADD COLUMN `b3_como_apoio` TEXT NULL COMMENT 'Como foi o apoio (JSON array)' AFTER `b3_apoio_politicas`;

-- ================================================
-- MÓDULO IV: Ponte Intermediação (C1-C13)
-- ================================================

ALTER TABLE `formularios`
ADD COLUMN `c1_servicos_buscados` TEXT NULL COMMENT 'Serviços de intermediação (JSON array)' AFTER `b3_como_apoio`,
ADD COLUMN `c2_encaminhamento_formal` ENUM('sim','nao') NULL COMMENT 'Houve encaminhamento formal?' AFTER `c1_servicos_buscados`,
ADD COLUMN `c3_intermediacao` ENUM('sim','nao') NULL COMMENT 'EMATER intermediou atendimento?' AFTER `c2_encaminhamento_formal`,
ADD COLUMN `c4_acompanhamento` VARCHAR(10) NULL COMMENT 'Nota acompanhamento (1-5)' AFTER `c3_intermediacao`,
ADD COLUMN `c5_sem_emater` VARCHAR(10) NULL COMMENT 'Nota dificuldade sem EMATER (1-5)' AFTER `c4_acompanhamento`,
ADD COLUMN `c6_mecanismos` TEXT NULL COMMENT 'Mecanismos de contato (JSON array)' AFTER `c5_sem_emater`,
ADD COLUMN `c7_tempo_atendimento` VARCHAR(30) NULL COMMENT 'Tempo médio de resposta' AFTER `c6_mecanismos`,
ADD COLUMN `c8_apoio_pendencias` TEXT NULL COMMENT 'Apoio em pendências (JSON array)' AFTER `c7_tempo_atendimento`,
ADD COLUMN `c9_clareza_papeis` VARCHAR(10) NULL COMMENT 'Nota clareza de papéis (1-5)' AFTER `c8_apoio_pendencias`,
ADD COLUMN `c10_mensagens_divergentes` VARCHAR(20) NULL COMMENT 'Frequência mensagens divergentes' AFTER `c9_clareza_papeis`,
ADD COLUMN `c11_material_roteiro` ENUM('sim','nao') NULL COMMENT 'Recebeu material/roteiro?' AFTER `c10_mensagens_divergentes`,
ADD COLUMN `c12_resultados` TEXT NULL COMMENT 'Resultados alcançados (JSON array)' AFTER `c11_material_roteiro`,
ADD COLUMN `c13_satisfacao_ponte` VARCHAR(10) NULL COMMENT 'Satisfação com intermediação (1-5)' AFTER `c12_resultados`;

-- ================================================
-- MÓDULO III-D: Complementar Leite (D1-D7)
-- ================================================

ALTER TABLE `formularios`
ADD COLUMN `d1_desempenho_tecnico` DECIMAL(10,2) NULL COMMENT 'Desempenho técnico (litros/vaca/dia)' AFTER `c13_satisfacao_ponte`,
ADD COLUMN `d2_custo_producao` DECIMAL(10,2) NULL COMMENT 'Custo produção (R$/litro)' AFTER `d1_desempenho_tecnico`,
ADD COLUMN `d3_preco_leite` DECIMAL(10,2) NULL COMMENT 'Preço recebido (R$/litro)' AFTER `d2_custo_producao`,
ADD COLUMN `d4_qualidade_antes` VARCHAR(20) NULL COMMENT 'Qualidade antes (CPP/CCS)' AFTER `d3_preco_leite`,
ADD COLUMN `d4_qualidade_atual` VARCHAR(20) NULL COMMENT 'Qualidade atual (CPP/CCS)' AFTER `d4_qualidade_antes`,
ADD COLUMN `d5_participou_foruns` ENUM('sim','nao') NULL COMMENT 'Participou de fóruns?' AFTER `d4_qualidade_atual`,
ADD COLUMN `d6_beneficios_foruns` TEXT NULL COMMENT 'Benefícios dos fóruns (JSON array)' AFTER `d5_participou_foruns`,
ADD COLUMN `d7_sugestoes_melhorias` TEXT NULL COMMENT 'Sugestões de melhorias' AFTER `d6_beneficios_foruns`;

-- ================================================
-- MÓDULO V: Encerramento (E1-E3)
-- ================================================

ALTER TABLE `formularios`
ADD COLUMN `e1_autoriza_contato` ENUM('sim','nao') NULL COMMENT 'Autoriza contato futuro?' AFTER `d7_sugestoes_melhorias`,
ADD COLUMN `e2_telefone_contato` VARCHAR(20) NULL COMMENT 'Telefone para contato' AFTER `e1_autoriza_contato`,
ADD COLUMN `e2_email_contato` VARCHAR(100) NULL COMMENT 'E-mail para contato' AFTER `e2_telefone_contato`,
ADD COLUMN `e3_nome_aplicador` VARCHAR(100) NULL COMMENT 'Nome do aplicador/técnico' AFTER `e2_email_contato`;

-- ================================================
-- ÍNDICES para melhorar performance
-- ================================================

-- Índices para campos mais consultados
CREATE INDEX idx_sistema_produtivo ON formularios(sistema_produtivo);
CREATE INDEX idx_area_produtiva ON formularios(area_produtiva);
CREATE INDEX idx_tempo_atendimento ON formularios(tempo_atendimento);
CREATE INDEX idx_organizacao_coletiva ON formularios(organizacao_coletiva);
CREATE INDEX idx_mudanca_producao ON formularios(mudanca_producao);
CREATE INDEX idx_a1_pratica_sustentavel ON formularios(a1_pratica_sustentavel);
CREATE INDEX idx_a11_agregacao_valor ON formularios(a11_agregacao_valor);
CREATE INDEX idx_c2_encaminhamento_formal ON formularios(c2_encaminhamento_formal);
CREATE INDEX idx_c3_intermediacao ON formularios(c3_intermediacao);
CREATE INDEX idx_e1_autoriza_contato ON formularios(e1_autoriza_contato);

-- Reabilitar verificação de chaves estrangeiras
SET FOREIGN_KEY_CHECKS = 1;

-- ================================================
-- VERIFICAÇÃO
-- ================================================

-- Verificar se a tabela existe
SHOW TABLES LIKE 'formularios';

-- Mostrar estrutura atualizada
DESCRIBE formularios;

-- Contar colunas
SELECT COUNT(*) as total_colunas
FROM information_schema.COLUMNS 
WHERE TABLE_SCHEMA = 'ematech_db' 
  AND TABLE_NAME = 'formularios';

-- ================================================
-- FIM DO SCRIPT
-- ================================================
