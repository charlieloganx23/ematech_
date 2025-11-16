<?php
/**
 * API de Sincronização - VERSÃO COMPLETA CORRIGIDA
 * Módulo D corrigido para MERCADOS (d1-d13)
 * Campo telefone corrigido para e1_telefone_whatsapp
 */

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    returnError('Método não permitido. Use POST.', 405);
}

$json = file_get_contents('php://input');
if (empty($json)) {
    logError('Sync: JSON vazio recebido');
    returnError('Dados não enviados', 400);
}

$data = json_decode($json, true);
if (!$data) {
    logError('Sync: Erro ao decodificar JSON: ' . json_last_error_msg());
    returnError('JSON inválido: ' . json_last_error_msg(), 400);
}

// Validar campos obrigatórios
$camposObrigatorios = ['protocolo', 'timestamp_inicio', 'timestamp_fim'];
foreach ($camposObrigatorios as $campo) {
    if (empty($data[$campo])) {
        returnError("Campo obrigatório ausente: $campo", 400);
    }
}

if (!validarProtocolo($data['protocolo'])) {
    returnError('Formato de protocolo inválido. Use: EMATER-AAAA-NNNN', 400);
}

try {
    $pdo = getConnection();
    $pdo->beginTransaction();

    $stmt = $pdo->prepare("SELECT id FROM formularios WHERE protocolo = :protocolo");
    $stmt->execute([':protocolo' => $data['protocolo']]);
    $existente = $stmt->fetch();

    // Array completo de campos
    $campos = [
        ':timestamp_inicio' => $data['timestamp_inicio'],
        ':timestamp_fim' => $data['timestamp_fim'],
        ':duracao_minutos' => $data['duracao_minutos'] ?? null,
        // Módulo I
        ':identificador_iniciais' => $data['identificador_iniciais'] ?? null,
        ':id_propriedade_sigater' => $data['id_propriedade_sigater'] ?? null,
        ':municipio' => $data['municipio'] ?? null,
        ':comunidade_localidade' => $data['comunidade_localidade'] ?? null,
        ':atendimento_emater' => $data['atendimento_emater'] ?? null,
        ':consentimento' => $data['consentimento'] ?? null,
        // Módulo II
        ':sistema_produtivo' => $data['sistema_produtivo'] ?? null,
        ':sistema_produtivo_outro' => $data['sistema_produtivo_outro'] ?? null,
        ':area_produtiva' => $data['area_produtiva'] ?? null,
        ':tempo_atendimento' => $data['tempo_atendimento'] ?? null,
        ':organizacao_coletiva' => $data['organizacao_coletiva'] ?? null,
        ':publicos_prioritarios' => $data['publicos_prioritarios'] ?? null,
        ':canais_comercializacao' => $data['canais_comercializacao'] ?? null,
        ':canais_comercializacao_outros' => $data['canais_comercializacao_outros'] ?? null,
        ':documentacao' => $data['documentacao'] ?? null,
        ':mudanca_producao' => $data['mudanca_producao'] ?? null,
        ':mudanca_qualidade' => $data['mudanca_qualidade'] ?? null,
        ':mudanca_vendas' => $data['mudanca_vendas'] ?? null,
        // Módulo III-A
        ':a1_pratica_sustentavel' => $data['a1_pratica_sustentavel'] ?? null,
        ':a2_praticas' => $data['a2_praticas'] ?? null,
        ':a3_ano_inicio' => $data['a3_ano_inicio'] ?? null,
        ':a4_contribuicao_emater' => $data['a4_contribuicao_emater'] ?? null,
        ':a5_motivo_nao_adocao' => $data['a5_motivo_nao_adocao'] ?? null,
        ':a6_produtividade_antes' => $data['a6_produtividade_antes'] ?? null,
        ':a6_produtividade_antes_ns' => $data['a6_produtividade_antes_ns'] ?? null,
        ':a6_produtividade_atual' => $data['a6_produtividade_atual'] ?? null,
        ':a6_produtividade_atual_ns' => $data['a6_produtividade_atual_ns'] ?? null,
        ':a7_renda_antes' => $data['a7_renda_antes'] ?? null,
        ':a7_renda_atual' => $data['a7_renda_atual'] ?? null,
        ':a8_condicoes_trabalho' => $data['a8_condicoes_trabalho'] ?? null,
        ':a9_atribui_emater' => $data['a9_atribui_emater'] ?? null,
        ':a10_reducao_perdas' => $data['a10_reducao_perdas'] ?? null,
        ':a10_estimativa_reducao' => $data['a10_estimativa_reducao'] ?? null,
        ':a11_agregacao_valor' => $data['a11_agregacao_valor'] ?? null,
        ':a11_tipos_agregacao' => $data['a11_tipos_agregacao'] ?? null,
        ':a12_efeito_preco' => $data['a12_efeito_preco'] ?? null,
        ':a13_insercao_mercados' => $data['a13_insercao_mercados'] ?? null,
        ':a14_dificuldades' => $data['a14_dificuldades'] ?? null,
        ':a15_satisfacao_geral' => $data['a15_satisfacao_geral'] ?? null,
        // Módulo III-B
        ':b1_mudou_percepcao' => $data['b1_mudou_percepcao'] ?? null,
        ':b2_acesso_politicas' => $data['b2_acesso_politicas'] ?? null,
        ':b3_apoio_politicas' => $data['b3_apoio_politicas'] ?? null,
        ':b3_como_apoio' => $data['b3_como_apoio'] ?? null,
        // Módulo IV
        ':c1_servicos_buscados' => $data['c1_servicos_buscados'] ?? null,
        ':c2_encaminhamento_formal' => $data['c2_encaminhamento_formal'] ?? null,
        ':c3_intermediacao' => $data['c3_intermediacao'] ?? null,
        ':c4_acompanhamento' => $data['c4_acompanhamento'] ?? null,
        ':c5_sem_emater' => $data['c5_sem_emater'] ?? null,
        ':c6_mecanismos' => $data['c6_mecanismos'] ?? null,
        ':c7_tempo_atendimento' => $data['c7_tempo_atendimento'] ?? null,
        ':c8_apoio_pendencias' => $data['c8_apoio_pendencias'] ?? null,
        ':c9_clareza_papeis' => $data['c9_clareza_papeis'] ?? null,
        ':c10_mensagens_divergentes' => $data['c10_mensagens_divergentes'] ?? null,
        ':c11_material_roteiro' => $data['c11_material_roteiro'] ?? null,
        ':c12_resultados' => $data['c12_resultados'] ?? null,
        ':c13_satisfacao_ponte' => $data['c13_satisfacao_ponte'] ?? null,
        // Módulo III-D: MERCADOS (corrigido)
        ':d1_orientacao_demanda' => $data['d1_orientacao_demanda'] ?? null,
        ':d2_tipo_informacao' => $data['d2_tipo_informacao'] ?? null,
        ':d3_influencia_producao' => $data['d3_influencia_producao'] ?? null,
        ':d4_alerta_riscos' => $data['d4_alerta_riscos'] ?? null,
        ':d5_coordenacao' => $data['d5_coordenacao'] ?? null,
        ':d6_compreensao' => $data['d6_compreensao'] ?? null,
        ':d7_apl' => $data['d7_apl'] ?? null,
        ':d7_alinhamento_apl' => $data['d7_alinhamento_apl'] ?? null,
        ':d8_acoes_coletivas' => $data['d8_acoes_coletivas'] ?? null,
        ':d9_orientacao_canais' => $data['d9_orientacao_canais'] ?? null,
        ':d10_apoio_documentacao' => $data['d10_apoio_documentacao'] ?? null,
        ':d11_venda_assistida' => $data['d11_venda_assistida'] ?? null,
        ':d12_dificuldades' => $data['d12_dificuldades'] ?? null,
        ':d13_satisfacao_mercados' => $data['d13_satisfacao_mercados'] ?? null,
        // Módulo V (campo telefone corrigido)
        ':e1_autoriza_contato' => $data['e1_autoriza_contato'] ?? null,
        ':e1_telefone_whatsapp' => $data['e1_telefone_whatsapp'] ?? null,
        ':e2_email_contato' => $data['e2_email_contato'] ?? null,
        ':e3_nome_aplicador' => $data['e3_nome_aplicador'] ?? null,
        // GPS
        ':latitude' => $data['latitude'] ?? null,
        ':longitude' => $data['longitude'] ?? null,
        ':gps_precisao' => $data['gps_precisao'] ?? null,
        ':gps_altitude' => $data['gps_altitude'] ?? null,
        ':gps_timestamp' => $data['gps_timestamp'] ?? null,
        // Metadados
        ':respostas_json' => json_encode($data['respostas'] ?? [], JSON_UNESCAPED_UNICODE),
        ':status' => $data['status'] ?? 'completo',
        ':codigo_encerramento' => $data['codigo_encerramento'] ?? null,
        ':motivo_encerramento' => $data['motivo_encerramento'] ?? null,
        ':ip_origem' => getClientIP(),
        ':user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown'
    ];

    if ($existente) {
        $formulario_id = $existente['id'];
        $sql = "UPDATE formularios SET
                timestamp_inicio = :timestamp_inicio, timestamp_fim = :timestamp_fim, duracao_minutos = :duracao_minutos,
                identificador_iniciais = :identificador_iniciais, id_propriedade_sigater = :id_propriedade_sigater,
                municipio = :municipio, comunidade_localidade = :comunidade_localidade,
                atendimento_emater = :atendimento_emater, consentimento = :consentimento,
                sistema_produtivo = :sistema_produtivo, sistema_produtivo_outro = :sistema_produtivo_outro,
                area_produtiva = :area_produtiva, tempo_atendimento = :tempo_atendimento,
                organizacao_coletiva = :organizacao_coletiva, publicos_prioritarios = :publicos_prioritarios,
                canais_comercializacao = :canais_comercializacao, canais_comercializacao_outros = :canais_comercializacao_outros,
                documentacao = :documentacao, mudanca_producao = :mudanca_producao,
                mudanca_qualidade = :mudanca_qualidade, mudanca_vendas = :mudanca_vendas,
                a1_pratica_sustentavel = :a1_pratica_sustentavel, a2_praticas = :a2_praticas,
                a3_ano_inicio = :a3_ano_inicio, a4_contribuicao_emater = :a4_contribuicao_emater,
                a5_motivo_nao_adocao = :a5_motivo_nao_adocao, a6_produtividade_antes = :a6_produtividade_antes,
                a6_produtividade_antes_ns = :a6_produtividade_antes_ns, a6_produtividade_atual = :a6_produtividade_atual,
                a6_produtividade_atual_ns = :a6_produtividade_atual_ns, a7_renda_antes = :a7_renda_antes,
                a7_renda_atual = :a7_renda_atual, a8_condicoes_trabalho = :a8_condicoes_trabalho,
                a9_atribui_emater = :a9_atribui_emater, a10_reducao_perdas = :a10_reducao_perdas,
                a10_estimativa_reducao = :a10_estimativa_reducao, a11_agregacao_valor = :a11_agregacao_valor,
                a11_tipos_agregacao = :a11_tipos_agregacao, a12_efeito_preco = :a12_efeito_preco,
                a13_insercao_mercados = :a13_insercao_mercados, a14_dificuldades = :a14_dificuldades,
                a15_satisfacao_geral = :a15_satisfacao_geral,
                b1_mudou_percepcao = :b1_mudou_percepcao, b2_acesso_politicas = :b2_acesso_politicas,
                b3_apoio_politicas = :b3_apoio_politicas, b3_como_apoio = :b3_como_apoio,
                c1_servicos_buscados = :c1_servicos_buscados, c2_encaminhamento_formal = :c2_encaminhamento_formal,
                c3_intermediacao = :c3_intermediacao, c4_acompanhamento = :c4_acompanhamento,
                c5_sem_emater = :c5_sem_emater, c6_mecanismos = :c6_mecanismos,
                c7_tempo_atendimento = :c7_tempo_atendimento, c8_apoio_pendencias = :c8_apoio_pendencias,
                c9_clareza_papeis = :c9_clareza_papeis, c10_mensagens_divergentes = :c10_mensagens_divergentes,
                c11_material_roteiro = :c11_material_roteiro, c12_resultados = :c12_resultados,
                c13_satisfacao_ponte = :c13_satisfacao_ponte,
                d1_orientacao_demanda = :d1_orientacao_demanda, d2_tipo_informacao = :d2_tipo_informacao,
                d3_influencia_producao = :d3_influencia_producao, d4_alerta_riscos = :d4_alerta_riscos,
                d5_coordenacao = :d5_coordenacao, d6_compreensao = :d6_compreensao,
                d7_apl = :d7_apl, d7_alinhamento_apl = :d7_alinhamento_apl,
                d8_acoes_coletivas = :d8_acoes_coletivas, d9_orientacao_canais = :d9_orientacao_canais,
                d10_apoio_documentacao = :d10_apoio_documentacao, d11_venda_assistida = :d11_venda_assistida,
                d12_dificuldades = :d12_dificuldades, d13_satisfacao_mercados = :d13_satisfacao_mercados,
                e1_autoriza_contato = :e1_autoriza_contato, e1_telefone_whatsapp = :e1_telefone_whatsapp,
                e2_email_contato = :e2_email_contato, e3_nome_aplicador = :e3_nome_aplicador,
                latitude = :latitude, longitude = :longitude, gps_precisao = :gps_precisao,
                gps_altitude = :gps_altitude, gps_timestamp = :gps_timestamp,
                respostas_json = :respostas_json, status = :status,
                codigo_encerramento = :codigo_encerramento, motivo_encerramento = :motivo_encerramento,
                ip_origem = :ip_origem, user_agent = :user_agent
                WHERE id = :id";

        $campos[':id'] = $formulario_id;
        $stmt = $pdo->prepare($sql);
        $stmt->execute($campos);

        $stmt = $pdo->prepare("DELETE FROM formulario_fotos WHERE formulario_id = :id");
        $stmt->execute([':id' => $formulario_id]);

        $acao = 'update';
        $mensagem = 'Formulário atualizado com sucesso';

    } else {
        $sql = "INSERT INTO formularios
                (protocolo, timestamp_inicio, timestamp_fim, duracao_minutos,
                 identificador_iniciais, id_propriedade_sigater, municipio, comunidade_localidade,
                 atendimento_emater, consentimento,
                 sistema_produtivo, sistema_produtivo_outro, area_produtiva, tempo_atendimento,
                 organizacao_coletiva, publicos_prioritarios, canais_comercializacao, canais_comercializacao_outros,
                 documentacao, mudanca_producao, mudanca_qualidade, mudanca_vendas,
                 a1_pratica_sustentavel, a2_praticas, a3_ano_inicio, a4_contribuicao_emater, a5_motivo_nao_adocao,
                 a6_produtividade_antes, a6_produtividade_antes_ns, a6_produtividade_atual, a6_produtividade_atual_ns,
                 a7_renda_antes, a7_renda_atual, a8_condicoes_trabalho, a9_atribui_emater,
                 a10_reducao_perdas, a10_estimativa_reducao, a11_agregacao_valor, a11_tipos_agregacao,
                 a12_efeito_preco, a13_insercao_mercados, a14_dificuldades, a15_satisfacao_geral,
                 b1_mudou_percepcao, b2_acesso_politicas, b3_apoio_politicas, b3_como_apoio,
                 c1_servicos_buscados, c2_encaminhamento_formal, c3_intermediacao, c4_acompanhamento,
                 c5_sem_emater, c6_mecanismos, c7_tempo_atendimento, c8_apoio_pendencias,
                 c9_clareza_papeis, c10_mensagens_divergentes, c11_material_roteiro, c12_resultados, c13_satisfacao_ponte,
                 d1_orientacao_demanda, d2_tipo_informacao, d3_influencia_producao, d4_alerta_riscos,
                 d5_coordenacao, d6_compreensao, d7_apl, d7_alinhamento_apl,
                 d8_acoes_coletivas, d9_orientacao_canais, d10_apoio_documentacao, d11_venda_assistida,
                 d12_dificuldades, d13_satisfacao_mercados,
                 e1_autoriza_contato, e1_telefone_whatsapp, e2_email_contato, e3_nome_aplicador,
                 latitude, longitude, gps_precisao, gps_altitude, gps_timestamp,
                 respostas_json, status, codigo_encerramento, motivo_encerramento, ip_origem, user_agent)
                VALUES
                (:protocolo, :timestamp_inicio, :timestamp_fim, :duracao_minutos,
                 :identificador_iniciais, :id_propriedade_sigater, :municipio, :comunidade_localidade,
                 :atendimento_emater, :consentimento,
                 :sistema_produtivo, :sistema_produtivo_outro, :area_produtiva, :tempo_atendimento,
                 :organizacao_coletiva, :publicos_prioritarios, :canais_comercializacao, :canais_comercializacao_outros,
                 :documentacao, :mudanca_producao, :mudanca_qualidade, :mudanca_vendas,
                 :a1_pratica_sustentavel, :a2_praticas, :a3_ano_inicio, :a4_contribuicao_emater, :a5_motivo_nao_adocao,
                 :a6_produtividade_antes, :a6_produtividade_antes_ns, :a6_produtividade_atual, :a6_produtividade_atual_ns,
                 :a7_renda_antes, :a7_renda_atual, :a8_condicoes_trabalho, :a9_atribui_emater,
                 :a10_reducao_perdas, :a10_estimativa_reducao, :a11_agregacao_valor, :a11_tipos_agregacao,
                 :a12_efeito_preco, :a13_insercao_mercados, :a14_dificuldades, :a15_satisfacao_geral,
                 :b1_mudou_percepcao, :b2_acesso_politicas, :b3_apoio_politicas, :b3_como_apoio,
                 :c1_servicos_buscados, :c2_encaminhamento_formal, :c3_intermediacao, :c4_acompanhamento,
                 :c5_sem_emater, :c6_mecanismos, :c7_tempo_atendimento, :c8_apoio_pendencias,
                 :c9_clareza_papeis, :c10_mensagens_divergentes, :c11_material_roteiro, :c12_resultados, :c13_satisfacao_ponte,
                 :d1_orientacao_demanda, :d2_tipo_informacao, :d3_influencia_producao, :d4_alerta_riscos,
                 :d5_coordenacao, :d6_compreensao, :d7_apl, :d7_alinhamento_apl,
                 :d8_acoes_coletivas, :d9_orientacao_canais, :d10_apoio_documentacao, :d11_venda_assistida,
                 :d12_dificuldades, :d13_satisfacao_mercados,
                 :e1_autoriza_contato, :e1_telefone_whatsapp, :e2_email_contato, :e3_nome_aplicador,
                 :latitude, :longitude, :gps_precisao, :gps_altitude, :gps_timestamp,
                 :respostas_json, :status, :codigo_encerramento, :motivo_encerramento, :ip_origem, :user_agent)";

        $campos[':protocolo'] = $data['protocolo'];
        $stmt = $pdo->prepare($sql);
        $stmt->execute($campos);

        $formulario_id = $pdo->lastInsertId();
        $acao = 'insert';
        $mensagem = 'Formulário salvo com sucesso';
    }

    // Fotos
    $total_fotos = 0;
    if (!empty($data['fotos']) && is_array($data['fotos'])) {
        $sql_foto = "INSERT INTO formulario_fotos
                     (formulario_id, nome_arquivo, foto_base64, tamanho_bytes, foto_timestamp, ordem)
                     VALUES (:formulario_id, :nome_arquivo, :foto_base64, :tamanho_bytes, :foto_timestamp, :ordem)";

        $stmt_foto = $pdo->prepare($sql_foto);
        foreach ($data['fotos'] as $index => $foto) {
            if ($index >= MAX_FOTOS) break;
            $stmt_foto->execute([
                ':formulario_id' => $formulario_id,
                ':nome_arquivo' => $foto['nome'] ?? 'foto_' . ($index + 1) . '.jpg',
                ':foto_base64' => $foto['data'] ?? null,
                ':tamanho_bytes' => isset($foto['data']) ? strlen($foto['data']) : 0,
                ':foto_timestamp' => $foto['timestamp'] ?? date('Y-m-d H:i:s'),
                ':ordem' => $index + 1
            ]);
            $total_fotos++;
        }
    }

    logSync($formulario_id, $data['protocolo'], $acao, 'sucesso');
    $pdo->commit();

    returnSuccess([
        'formulario_id' => $formulario_id,
        'protocolo' => $data['protocolo'],
        'total_fotos' => $total_fotos,
        'acao' => $acao
    ], $mensagem);

} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    logError('Erro ao salvar formulário: ' . $e->getMessage());
    logSync(null, $data['protocolo'] ?? 'unknown', 'insert', 'erro', $e->getMessage());
    returnError('Erro ao salvar formulário', 500, DEBUG_MODE ? $e->getMessage() : null);
}
