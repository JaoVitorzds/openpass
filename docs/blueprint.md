# Loyalty cards from first principles | Fidelidade do zero

This product specification is available under CC0-1.0. The repository code is Apache-2.0. You can design an independent implementation using these requirements, your own artwork and your own code. Commercial adaptations are permitted. Follow Apache-2.0 when redistributing the software.

Esta especificação está disponível sob CC0-1.0. O código do repositório usa Apache-2.0. Para um produto independente, implemente os requisitos com código, identidade e arte originais. É permitido comercializar adaptações. Observe a Apache-2.0 ao redistribuir o software.

## English

Ask for the brand, country, language, currency, goal and reward. Build a browser-first service on the operator's own domain. Avoid hardcoded services, external tracking and payment processing.

1. Model companies, roles, branches, draft and published program versions, membership, immutable events and delivery jobs. Scope every query and job to its tenant. Keep secrets outside public bundles.
2. Let the owner choose a logo, colors, artwork, rules and terms. Preview several balances independently of the ledger. Validate contrast and narrow screens. Show a publication summary.
3. Print a public enrollment URL as a QR code. On acceptance, create or recover one membership with a private session and secure recovery. Display a different random, revocable scan code. Neither QR authorizes writes.
4. Let a signed-in cashier scan or type that code. Lock the membership, deduplicate the request, check its revision, write the new balance, event and delivery job together. An eighth stamp unlocks one coffee. Block further credits until confirmed redemption returns it to zero. Record corrections as compensating events.
5. Keep the web card live without native providers. Retry optional wallet updates in the background without repeating purchases. Test two shops, concurrent redemption, offline failures, backup and restore. Use synthetic data only in a separate browser demo.

## Português

Pergunte qual é a marca, o país, o idioma, a moeda, a meta e a recompensa. Crie um serviço no domínio da loja que funcione pelo navegador, sem rastreamento ou processamento de pagamentos.

1. Modele empresas, funções, filiais, versões publicadas, rascunhos, adesões, eventos imutáveis e fila de entrega. Limite cada consulta e tarefa à organização autorizada. Mantenha os segredos no servidor.
2. Ofereça logo, cores, arte, regras e termos. A prévia permite simular vários saldos sem mexer no extrato. Verifique contraste, telas pequenas e resumo da publicação.
3. Imprima o link de adesão em QR. Com aceite, crie ou recupere uma adesão por sessão privada e recuperação segura. Exiba outro código aleatório e revogável para leitura no caixa. Nenhum QR autoriza gravação.
4. O caixa autenticado lê ou digita o código. Trave a adesão, recuse repetições, confira a versão e grave saldo, evento e tarefa de entrega juntos. O oitavo carimbo libera um café. Bloqueie créditos até o resgate confirmado zerar o ciclo. Corrija erros com eventos de estorno.
5. Atualize o cartão web sem depender de carteiras nativas. Repita entregas pendentes sem repetir compras. Teste duas lojas, resgates simultâneos, perda de rede, backup e restauração. Isole a demo no navegador e use dados fictícios.
