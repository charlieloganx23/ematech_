-- Corrigir Módulo III-D: Remover campos de LEITE e adicionar campos de MERCADOS

-- Remover colunas antigas (Módulo Leite)
ALTER TABLE formularios DROP COLUMN IF EXISTS d1_desempenho_tecnico;
ALTER TABLE formularios DROP COLUMN IF EXISTS d2_custo_producao;
ALTER TABLE formularios DROP COLUMN IF EXISTS d3_preco_leite;
ALTER TABLE formularios DROP COLUMN IF EXISTS d4_qualidade_antes;
ALTER TABLE formularios DROP COLUMN IF EXISTS d4_qualidade_atual;
ALTER TABLE formularios DROP COLUMN IF EXISTS d5_participou_foruns;
ALTER TABLE formularios DROP COLUMN IF EXISTS d6_beneficios_foruns;
ALTER TABLE formularios DROP COLUMN IF EXISTS d7_sugestoes_melhorias;

-- Adicionar colunas novas (Módulo Mercados)
ALTER TABLE formularios ADD COLUMN IF NOT EXISTS d1_orientacao_demanda VARCHAR(20);
ALTER TABLE formularios ADD COLUMN IF NOT EXISTS d2_tipo_informacao TEXT;
ALTER TABLE formularios ADD COLUMN IF NOT EXISTS d3_influencia_producao INT;
ALTER TABLE formularios ADD COLUMN IF NOT EXISTS d4_alerta_riscos VARCHAR(20);
ALTER TABLE formularios ADD COLUMN IF NOT EXISTS d5_coordenacao VARCHAR(20);
ALTER TABLE formularios ADD COLUMN IF NOT EXISTS d6_compreensao INT;
ALTER TABLE formularios ADD COLUMN IF NOT EXISTS d7_apl VARCHAR(20);
ALTER TABLE formularios ADD COLUMN IF NOT EXISTS d7_alinhamento_apl INT;
ALTER TABLE formularios ADD COLUMN IF NOT EXISTS d8_acoes_coletivas VARCHAR(20);
ALTER TABLE formularios ADD COLUMN IF NOT EXISTS d9_orientacao_canais VARCHAR(20);
ALTER TABLE formularios ADD COLUMN IF NOT EXISTS d10_apoio_documentacao TEXT;
ALTER TABLE formularios ADD COLUMN IF NOT EXISTS d11_venda_assistida TEXT;
ALTER TABLE formularios ADD COLUMN IF NOT EXISTS d12_dificuldades TEXT;
ALTER TABLE formularios ADD COLUMN IF NOT EXISTS d13_satisfacao_mercados INT;

-- Corrigir nome do campo telefone no Módulo V
ALTER TABLE formularios CHANGE COLUMN e2_telefone_contato e1_telefone_whatsapp VARCHAR(20);
