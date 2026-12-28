# Apple Wallet | Carteira da Apple

The issuer is the shop. Its end customers do not need developer accounts. No issuer credentials are distributed. The button is deliberately absent from the public preview.

## Manual steps

1. Review [developer membership](https://developer.apple.com/help/account/basics/about-your-developer-account) and possible annual fees. In Certificates, Identifiers & Profiles [create a Pass Type ID and signing certificate](https://developer.apple.com/help/account/capabilities/create-wallet-identifiers-and-certificates/). Record its exact identifier and your Team ID.
2. Generate a private key and certificate signing request locally, for example with Keychain Access on a Mac. Submit only the CSR to Apple. Download the issued certificate and the matching Apple WWDR intermediate from [Apple PKI](https://www.apple.com/certificateauthority/). Export the matching key privately. Convert certificates to PEM if necessary with `openssl x509 -inform DER -in input.cer -out output.pem`. Do not share the private key. The current loader reads an unencrypted PEM key from a restricted read-only secret mount. Restrict host access and use encrypted storage.
3. Configure your PUBLIC_URL HTTPS origin. In Settings → Management → Wallets & webhooks find the organization's private folder. Mount signer.pem, key.pem, wwdr.pem, apple.json and the official localized apple-badge.png in that folder. Obtain the badge under [Apple's guidelines](https://developer.apple.com/wallet/add-to-apple-wallet-guidelines/). Use the official artwork unchanged. The JSON contains two strings named `passTypeIdentifier` and `teamIdentifier`. Ensure the application user can read them.
4. Test checks local configuration, the signing pair, subject, intermediate signature, badge, HTTPS and expiry. It does not contact Apple. Enable Apple separately. Before expiry, request renewal, replace the matching files, retain the same team, Pass Type ID, domain and APP_SECRET, retest and issue a sample pass.

## Device checklist

Use a test program without personal data. Set coordinates for a real branch that you control. On an iPhone scan the printed shop QR, enroll, open the web card and tap Apple's official badge. The server returns an individually signed store card as application/vnd.apple.pkpass with private no-store headers. Confirm in Wallet. A download alone proves no installation.

The web service under /wallet/apple-service/v1 supports device registration and removal, changed serial lists, authenticated updated passes and a log endpoint that discards payloads. The worker sends an empty APNs update signal over outbound HTTPS using the pass certificate. Allow Apple's production APNs host. Check registration, credit from another browser, open the updated card and verify the same serial, barcode and new balance. Delete the pass and check unregistration. Provider acceptance does not confirm an on-screen update.

[Location relevance](https://developer.apple.com/documentation/walletpasses/showing-a-pass-on-the-lock-screen) uses up to ten branch coordinates and a balance-dependent relevantText. Verify device location and pass settings before a nearby test. An arrival notification with an exact threshold cannot be promised. See [Apple's update protocol](https://developer.apple.com/documentation/walletpasses/adding-a-web-service-to-update-passes).

## Português

A loja faz manualmente o cadastro de desenvolvedor, gera a chave e o CSR localmente e envia apenas o CSR no portal da Apple. Crie o Pass Type ID, obtenha o certificado e a intermediária WWDR correspondente. Anote o Team ID. Em Configurações → Gestão → Carteiras e webhooks confira a pasta da organização. Monte os cinco arquivos descritos acima com acesso restrito. Use somente o selo oficial autorizado. Clique em Testar e depois Ativar. O teste local não confirma aceitação pela Apple.

Com HTTPS, use o QR da loja no iPhone, aceite a adesão, abra o cartão web e toque no selo da Apple. Confirme na Carteira. Faça uma compra de teste em outro navegador, confira a atualização e teste a sugestão de proximidade com permissão de localização. Renove antes do vencimento mantendo identificadores, domínio e segredo do servidor. O teste automatizado usa certificados temporários locais. A validação no iPhone continua necessária.
