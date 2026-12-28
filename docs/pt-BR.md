# OpenPass em português

[Site](https://jaovitorzds.github.io/openpass/) · [Tutorial interativo](https://jaovitorzds.github.io/openpass/demo/?tour=1) · [Criar com sua IA](blueprint.md)

O OpenPass é um projeto de portfólio e uma referência para criar seu próprio sistema. Quem adapta o exemplo assume a instalação, a segurança, o suporte e as atualizações da própria versão. Não há compromisso de manutenção, correções ou versões futuras pelo autor.

![Prévia do Card Studio](screenshots/studio-pt.png)

## Crie sua própria versão

1. Defina o estabelecimento, a recompensa, a meta e as regras. Uma padaria pode oferecer um doce após seis compras.
2. Para começar do zero, entregue o [guia de requisitos](blueprint.md) a uma IA ou a um desenvolvedor. Para aproveitar o código, trabalhe em uma cópia ou fork separado, observando a licença ao redistribuir.
3. Estude as [regras](../src/domain.ts), o [editor](../src/Studio.tsx), a [adesão](../server/service.ts), o [registro de operações](../server/business.ts) e a [fila](../server/worker.ts). Troque nome, imagens, cores, textos e regras. Use banco, domínio e credenciais próprios.
4. Instale sua versão e faça uma compra de teste em outro navegador. Confira o extrato, o resgate e a recuperação do cartão antes de integrar carteiras nativas.

### Prompt para enviar à sua IA

> Leia o guia de requisitos do OpenPass e consulte os arquivos de referência. Pergunte sobre meu negócio, minha marca, minhas regras e minha hospedagem. Crie meu próprio sistema em outro repositório. Comece com adesão pelo QR da loja, cartão web com código individual e caixa autenticado. Use infraestrutura própria. Teste permissões, resgates simultâneos, recuperação e backup. Explique como instalar e manter minha versão. Se redistribuir uma adaptação, cumpra a Apache-2.0 e as licenças das dependências. Nunca publique segredos ou dados de clientes.

Envie o [guia](blueprint.md) junto com o [link de referência](https://github.com/JaoVitorzds/openpass). Se a IA não conseguir ler o GitHub, anexe apenas os arquivos de código e os requisitos necessários.

## Experimente em um minuto

Escolha PT. No Card Studio, mude o nome e a cor. Clique em **Aplicar na demo** para mudar a versão de exemplo. Sem aplicar, o caixa continua usando a versão publicada. Abra **Testar caixa → Adicionar carimbo → Resgatar café → Confirmar → Ver extrato**. O saldo de Lia passa de 7 para 8 e volta a zero. Abra **Clientes** para consultar outra ficha. A demo do Pages fica neste navegador por até 24 horas. Outro celular abre dados independentes. Não cadastre pessoas reais.

## Qual QR devo escanear?

| Quem | Onde | O que fazer |
| --- | --- | --- |
| Lojista | [QR da loja e NFC](https://jaovitorzds.github.io/openpass/demo/?view=share) | Depois de publicar, imprima o cartaz ou baixe o QR em PNG ou SVG. Todos os clientes podem usar o mesmo link de adesão. |
| Cliente | Câmera do celular | Leia o cartaz, aceite os termos, informe o primeiro nome e abra o cartão web. Guarde o código privado de recuperação. |
| Atendente | [Caixa](https://jaovitorzds.github.io/openpass/demo/?view=scan) | Clique em Usar câmera e leia o QR individual no cartão do cliente ou digite o código abaixo dele. Confira a pessoa, o saldo e confirme a operação. |

![QR no balcão](screenshots/shop.png)

### Posso usar NFC?

Sim, para abrir a adesão. Use uma etiqueta NDEF vazia e gravável. Em Android compatível, abra a página QR da loja e NFC no Chrome por HTTPS. Toque em Gravar etiqueta em branco, autorize e aproxime a etiqueta. Se o botão não aparecer, copie o link e use um gravador de NFC que aceite registros URL. Confira em outro aparelho antes de colar no balcão. Grave somente a URL da loja. Não grave dados de cliente. A leitura de uma carteira por terminal NFC para resgate requer outra integração.

### Onde adiciono à Apple Wallet?

1. A loja precisa de domínio HTTPS próprio e configurar seu [emissor Apple](apple-wallet.md). Os seletores Apple e Google do Studio mostram o desenho. A demo pública oferece somente cartão web.
2. No iPhone, leia o QR da loja ou aproxime o aparelho da etiqueta. Faça a adesão e abra o cartão web. Abaixo dele, toque no botão oficial **Adicionar à Carteira da Apple** e confirme no iOS. O passe fica junto dos outros cartões. Não é necessário aplicativo próprio da loja.
3. No Android, o processo equivalente usa [Google Wallet](google-wallet.md). Sem credenciais de emissor ainda é possível salvar o site. No Safari escolha Compartilhar → Adicionar à Tela de Início.
4. Em outro celular use Já possui cartão? e o código privado de recuperação. O nome e o número impresso não recuperam o saldo. O código abaixo do QR individual serve para consulta pelo caixa autenticado.

### Como funciona a proximidade?

Confira **[Configurações](https://jaovitorzds.github.io/openpass/demo/?view=settings) → Carteiras**. Arraste o saldo de exemplo. A simulação usa o mesmo cálculo que fornece o texto ao passe Apple. A loja informa nome da filial, endereço, latitude, longitude e fuso na instalação ou em Gestão → Filiais. Abra uma filial existente para ajustar a localização. Ao salvar, as carteiras configuradas entram na fila de atualização.

O passe Apple leva locais relevantes e um texto como “Falta 1 carimbo para ganhar Café grátis”. Ao mudar o saldo, o servidor sinaliza a atualização ao aparelho registrado. O Google recebe os locais do estabelecimento e o saldo. A plataforma controla a sugestão, o horário, a distância e as permissões. Não há aviso garantido a cada chegada, rastreamento contínuo ou carimbo por proximidade.

## Instalação independente

Instale Node.js 24 e Docker Desktop no Windows ou macOS. No Linux use Docker Engine com Compose v2. Inicie o Docker. Verifique `node -v`, `docker version` e `docker compose version`. Se a sua versão mantiver o instalador de exemplo, abra o terminal ou PowerShell na pasta do seu projeto que contém setup.mjs.

```sh
node setup.mjs
```

A primeira execução cria segredos aleatórios, prepara o banco, aplica migrações e inicia painel, worker, PostgreSQL e Redis. Guarde o código exibido no terminal. Ele só serve para a primeira instalação. Abra http://localhost:3000 e configure seu usuário, sistema, moeda, loja, fuso, coordenadas, marca, logo e recompensa. Use uma senha exclusiva com pelo menos 12 caracteres. Em Conteúdo personalize termos e link. Em Regras defina o programa, o bônus, a validade por inatividade e o nível ao atingir a meta. Pontos usam centavos inteiros, arredondamento para baixo e limite na meta.

Publique o primeiro cartão. Em Configurações → Gestão crie convites individuais com duração de 24 horas. Caixa consulta e registra operações, gerente também edita programas e faz ajustes, administrador também convida funcionários e proprietário controla emissores e novas organizações. O programa começa sem dados reais. Em /demo/ há uma sessão separada de duas horas ou 500 ações. Use `docker compose stop` para pausar e `docker compose up -d` para voltar.

### Celular e HTTPS

Localhost só funciona no próprio aparelho. Aponte um domínio seu no DNS para o servidor. Configure um proxy reverso com TLS, como no [exemplo do Caddy](self-hosting.md#https-and-phones). Em .env coloque PUBLIC_URL com a origem HTTPS sem barra final. Rode `docker compose up -d --force-recreate web worker`. Confira /health e teste o QR em um celular fora do Wi-Fi. Acesse o caixa em outro navegador. Ao confirmar um carimbo, o cartão web aberto deve refletir o novo saldo em alguns segundos.

Não exponha PostgreSQL ou Redis. Habilite TRUST_PROXY somente se o proxy substituir X-Real-IP e não puder ser contornado. SMTP_URL e MAIL_FROM permitem recuperar contas da equipe. Emissores usam arquivos protegidos em secrets por organização. Custos possíveis incluem servidor, domínio, e-mail, conta Apple e etiquetas. A instalação web não exige conta Apple, Google ou do autor.

### Backup, restauração e atualização

Desative temporariamente novas operações. Execute na pasta da instalação.

```sh
docker compose stop worker web
docker compose exec -T db pg_dump -U openpass -Fc -f /tmp/openpass.dump openpass
docker compose cp db:/tmp/openpass.dump ./openpass.dump
docker compose up -d
```

Guarde o dump, .env, secrets e a versão do código em backup criptografado. Logos e imagens ficam no banco. Nunca envie o backup ao GitHub. Para restaurar em outra máquina, use a mesma revisão do projeto, volumes novos, .env e secrets originais. Restaure o banco antes de abrir o sistema.

```sh
docker compose up -d --wait db
docker compose cp ./openpass.dump db:/tmp/openpass.dump
docker compose exec -T db pg_restore --exit-on-error --no-owner -U openpass -d openpass /tmp/openpass.dump
node setup.mjs
```

Confira login, quantidade de clientes e extrato antes de apontar o domínio. Teste a restauração sem disparar entregas reais. A fila pode ser reconstruída pelos eventos pendentes do banco. Antes de atualizar, anote a revisão, faça backup, leia as migrações, obtenha a versão desejada e execute novamente setup.mjs. Para voltar, restaure o código antigo e o backup correspondente em volumes vazios. Reconcilie operações mais recentes antes de liberar o acesso. Não use down -v na instalação em uso.

### Código aberto e uso comercial

A [Apache-2.0](../LICENSE) permite criar, hospedar e vender sua própria versão, inclusive de código fechado. Você pode usar sua marca sem colocar o nome do autor na interface, na publicidade ou em um link de rodapé. Um fork mantém sua cópia separada do repositório original.

Ao redistribuir o projeto ou uma adaptação, inclua a licença, sinalize de forma clara os arquivos modificados, mantenha os avisos pertinentes no código-fonte e reproduza os avisos aplicáveis do [NOTICE](../NOTICE) conforme a seção 4. É possível fazer isso nos arquivos ou na documentação. Respeite também as [licenças de terceiros](licenses.md).

A seção 3 concede direitos limitados sobre patentes dos contribuidores e prevê quando essa concessão termina. Não garante proteção geral contra processos nem cobre automaticamente patentes de terceiros. A seção 6 não concede uma autorização geral de uso de marcas. A manutenção da sua versão fica com você.
