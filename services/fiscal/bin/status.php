<?php
declare(strict_types=1);

use NFePHP\Common\Certificate;
use NFePHP\NFe\Tools;

if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }
require dirname(__DIR__) . '/vendor/autoload.php';

function requiredEnv(string $name): string {
    $value = getenv($name);
    if ($value === false || trim($value) === '') {
        throw new RuntimeException('Configuração ausente: ' . $name);
    }
    return $value;
}

try {
    $cnpj = requiredEnv('FISCAL_CNPJ');
    if (!preg_match('/^[0-9]{14}$/', $cnpj)) {
        throw new RuntimeException('CNPJ deve conter 14 dígitos.');
    }
    $path = requiredEnv('FISCAL_A1_PATH');
    if (!is_file($path) || !is_readable($path)) {
        throw new RuntimeException('Certificado não disponível no servidor.');
    }
    $contents = file_get_contents($path);
    if ($contents === false) {
        throw new RuntimeException('Não foi possível ler o certificado.');
    }
    $certificate = Certificate::readPfx($contents, requiredEnv('FISCAL_A1_PASSWORD'));
    $config = [
        'atualizacao' => date('Y-m-d H:i:s'),
        'tpAmb' => 2, // Imutável: homologação
        'razaosocial' => requiredEnv('FISCAL_RAZAO_SOCIAL'),
        'cnpj' => $cnpj,
        'siglaUF' => 'SP',
        'schemes' => 'PL_010i',
        'versao' => '4.00',
        'tokenIBPT' => '',
        'CSC' => '',
        'CSCid' => '',
        'aProxyConf' => ['proxyIp' => '', 'proxyPort' => '', 'proxyUser' => '', 'proxyPass' => '']
    ];
    $tools = new Tools(json_encode($config, JSON_THROW_ON_ERROR), $certificate);
    $tools->model(65);
    // Somente consulta o serviço de homologação; não cria ou transmite notas.
    $response = $tools->sefazStatus('SP');
    $xml = simplexml_load_string($response, SimpleXMLElement::class, LIBXML_NONET);
    if (!$xml) throw new RuntimeException('Resposta XML inválida.');
    $codes = $xml->xpath('//*[local-name()="cStat"]') ?: [];
    $code = isset($codes[0]) ? (string)$codes[0] : '';
    if ($code === '') throw new RuntimeException('Resposta sem status SEFAZ.');
    echo json_encode(['ambiente'=>'homologacao','modelo'=>65,'uf'=>'SP','cStat'=>$code,'disponivel'=>$code==='107'], JSON_THROW_ON_ERROR) . PHP_EOL;
    exit($code === '107' ? 0 : 1);
} catch (Throwable $error) {
    // Não imprimir exceções da biblioteca: podem conter informações sensíveis.
    fwrite(STDERR, "Falha na consulta de homologação. Revise configuração, certificado e conectividade em ambiente seguro.\n");
    exit(1);
}
