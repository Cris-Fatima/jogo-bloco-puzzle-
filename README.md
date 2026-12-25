# Mestre dos Blocos - Puzzle3D

Jogo de blocos de encaixe 2D e 3D desenvolvido pela **CrisTech Studios**.

## IDs do Google AdMob configurados

- **ID do aplicativo:** `ca-app-pub-3739937766907517~8290598025`
- **Banner Rodapé:** `ca-app-pub-3739937766907517/1082366859`
- **Premiado Poder:** `ca-app-pub-3739937766907517/8769285186`
- **app-ads.txt:** incluído neste pacote (`pub-3739937766907517`)

## Arquivos incluídos

- `index.html`, `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`
- `privacidade.html` (Política de Privacidade para a Google Play Console)
- `app-ads.txt` (verificação do Google AdMob)

## App Android

O jogo vai inteiro dentro do app (funciona sem internet). `index.html` é a fonte; `npm run build` monta a pasta `www/`.

```bash
npm install
npm run sync                                  # anúncios reais
cd android && ./gradlew bundleRelease         # gera o .aab da Play Console
```

- Para testar no celular com anúncios de teste: `ADS_TESTING=1 npm run sync` e `./gradlew assembleDebug`.
- A cada envio, aumente `versionCode` em `android/app/build.gradle`.
- A assinatura usa `android/upload.jks` e `android/keystore.properties`. **Nunca envie esses arquivos ao GitHub** (já estão no `.gitignore`).
- Textos, imagens e respostas da loja: pasta `loja/`.
