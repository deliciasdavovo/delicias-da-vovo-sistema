# Serviço fiscal — etapa 1

Este componente é exclusivamente de consulta de status da NFC-e (modelo 65) em homologação da SEFAZ-SP. Não emite, assina ou cancela notas. Não expõe endpoint HTTP nem lê segredos da interface.

Requisitos: PHP 8.2 ou superior, Composer e extensões declaradas em composer.json. Execute `composer install` nesta pasta; gere e revise o lockfile antes de implantar. A versão de NFePHP está fixada inicialmente em 5.2.12.

Configure as variáveis do arquivo .env.example **no ambiente seguro do servidor** (o script não carrega automaticamente arquivos .env). Instale o A1 em armazenamento protegido, fora do repositório e do diretório público. Não coloque senha no terminal compartilhado, no chat ou em logs. Execute:

```bash
php bin/status.php
```

Uma resposta com cStat 107 indica disponibilidade do serviço, **não** autorização/credenciamento do CNPJ. Falhas retornam código de saída não zero. Ninguém deve mudar tpAmb para 1 nesta versão.

Fontes técnicas:
- https://portal.fazenda.sp.gov.br/servicos/nfce/Paginas/WebServices.aspx
- https://github.com/nfephp-org/sped-nfe
- https://packagist.org/packages/nfephp-org/sped-nfe

Ainda é necessário validar a compatibilidade da versão, certificados, esquemas e comunicação no ambiente real; o runtime PHP não foi executado nesta etapa.
