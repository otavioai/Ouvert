# OUVERT Estratégias Corporativas

Site de **OUVERT Estratégias Corporativas**. A firma conduz. Otávio Berti (Luís Otávio Berti) assina estudos, o short briefing e o livro.

A frase de abertura é «Estratégias que sobrevivem ao tempo.» A oferta que organiza a casa é **AI Driven Strategies**: planejamento estratégico de longo prazo, assistido por modelos avançados de IA. O adjetivo ainda em confirmação está isolado em `content/ai-claim.ts`.

O site está em português. O inglês entra depois, no mesmo formato de dicionário — sem segunda língua publicada.

## Rodar localmente

Requisitos: Node.js 20+.

```bash
npm install
npm run dev
```

Abra [http://localhost:4317](http://localhost:4317).

```bash
npm run build    # export estático em out/
npm run start    # servir out/ na porta 4317
npm run lint
```

## Páginas

| Rota | O que é |
| --- | --- |
| `/` | Início |
| `/atuacao` | AI Driven Strategies, e abaixo as frentes de finanças, diagnóstico e M&A |
| `/casos` | Caso anonimizado de sell-side de uma vinícola, sem nome de cliente |
| `/estudos` | Artigos. LinkedIn agora, Substack quando o feed existir |
| `/briefing` | Short briefing: posts curtos do LinkedIn |
| `/livro` | *Hipóteses Sobrevivem à Decisão*, em breve, sem link de compra |
| `/sobre` | A firma e a assinatura |
| `/contato` | otavio.berti@ouvertestrategias.com.br |

## Atualizar imagens e vídeos

Abra `/admin`. A senha não fica no repositório: o build lê `ADMIN_PASSWORD_HASH`. Sem essa variável, o painel recusa o login. O painel pede um token do GitHub com permissão de escrita no repositório; o token permanece só na sessão do navegador. Publicar grava `content/media.json` e os arquivos em `public/media/`. Não grava senha. O site no ar muda quando a publicação estática reconstrói.

## Senha do painel `/admin`

`ADMIN_PASSWORD_HASH` é o SHA-256 da senha, em hexadecimal (64 caracteres). Não é a senha em texto. Se a variável falta, está vazia ou não tem esse formato, o painel recusa qualquer login e o build segue com o painel fechado.

O site é um export estático (`output: "export"`). O Next lê a variável na hora do `npm run build` e, quando ela existe, o hash entra na página gerada. Por isso:

- não commite a senha nem o hash (nem em `.env`, nem em JSON, nem no workflow);
- use uma senha nova — a que circulou em conversa não serve;
- depois de mudar a variável, rode o build de novo.

Gerar o hash sem deixar a senha no histórico do shell. O valor do secret são os 64 caracteres hexadecimais; ignore o traço no fim da linha:

```bash
read -s P; printf '%s' "$P" | shasum -a 256; unset P
```

No GitHub Pages: o repositório → Settings → Secrets and variables → Actions → New repository secret. Nome: `ADMIN_PASSWORD_HASH`. Valor: só o hash. O passo de build em `.github/workflows/pages.yml` recebe `secrets.ADMIN_PASSWORD_HASH`. Se o secret ainda não existir, o build conclui e o `/admin` fica fechado. Depois de gravar o secret, abra a aba Actions, escolha **Deploy GitHub Pages** e use **Run workflow**, ou envie qualquer commit para o `main`.

Na Vercel: o projeto → Settings → Environment Variables. Nome: `ADMIN_PASSWORD_HASH`. Valor: só o hash. Marque Production e, se o painel precisar abrir em preview, Preview também. Salve e faça um deploy novo. No computador, o mesmo nome vai em `.env.local` (o Git ignora esse arquivo; há um modelo vazio em `.env.example`).

## O que editar

- **A palavra «proprietários».** Só existe em `content/ai-claim.ts`. Para tirá-la, deixe `AI_MODELS_PROPRIETARY_WORD` como `""`. A frase passa a «modelos avançados de IA».
- **Posts.** `content/briefings.ts` e `content/estudos.ts`. Campos: `title`, `date`, `excerpt`, `url`, `source` (`linkedin` ou `substack`), `example`. A lista atual veio do perfil público. O LinkedIn não atualiza sozinho.
- **Substack.** `content/feeds.ts`. `SUBSTACK_FEED_URL` vazia mantém o RSS desligado. Com uma URL http(s), o build busca o XML e acrescenta os itens em Estudos.
- **Textos de interface.** `content/i18n/pt.ts`. O token `{modelos}` é trocado pela frase de `ai-claim.ts`.
- **Preços.** Só os que já estavam na oferta de setembro, em `content/atuacao.ts`. AI Driven Strategies segue sem faixa: o campo vazio aparece como `[PENDENTE]`.
- **Inglês, depois.** Passos em `content/i18n/index.ts`. Não publique `en` até o dicionário e os arquivos de conteúdo terem a mesma chave.

O LinkedIn público está em `content/site.ts`. Retrato, datas de cada passagem, editora do livro e preço de AI Driven Strategies seguem `[PENDENTE]`. O caso não tem nome de cliente.

## Metadados

Título, descrição, canonical, Open Graph e Twitter saem do servidor, pelo objeto `metadata` de cada página. `app/sitemap.ts` e `app/robots.ts` geram os arquivos no build.

## Publicação

Produção: [https://www.ouvertestrategias.com.br/](https://www.ouvertestrategias.com.br/). O site é estático (`output: "export"`). O workflow em `.github/workflows/pages.yml` publica o branch `main` no GitHub Pages, com `npm run build` e a pasta `out/`. O passo de build lê `ADMIN_PASSWORD_HASH` do secret de Actions. Sem esse secret, o build conclui e o `/admin` do Pages recusa o login. Na Vercel, a mesma variável entra em Settings → Environment Variables e também é lida no build.

`public/CNAME` leva o domínio. `public/.nojekyll` impede o Jekyll de ignorar `_next`.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS

Marca: wordmark e selo em `public/brand/`.
