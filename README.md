# OUVERT Estratégias Corporativas

Site da Ouvert. A firma se apresenta como boutique de estratégia e inteligência operacional. A frase de abertura é «Transforme inteligência em resultado operacional.»

Não há página de casos. O menu é O que resolvemos, Diagnóstico, Como trabalhamos, Ideias e Sobre, com o botão Solicitar diagnóstico. O Diagnóstico Ouvert está em `/diagnostico/`: 10 dias úteis, R$ 4.900, entregas confirmadas e o canal dos documentos (formulário ou e-mail criptografado). Acesso, provedores de IA, retenção, descarte e o encaixe do trabalho ficam no painel, desligados, até serem preenchidos. A faixa de experiência mostra Vallontano, Safra e Panamby Capital com a legenda confirmada de cada um, sem logo. Rotas antigas (`/atuacao/`, `/casos/`, `/estudos/`, `/briefing/`, `/livro/`) respondem 200 com atualização imediata para o endereço novo, canonical e noindex. O livro aparece em Sobre, como «em breve», sem editora e sem data.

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

## Idiomas

Português nas rotas sem prefixo. Inglês, espanhol e francês usam `/en/`, `/es/` e `/fr/`, com o caminho daquele idioma. O seletor PT · EN · ES · FR no topo permanece na mesma página. Campo vazio em outro idioma cai no português. `/clientes/vallontano/` não entra na tradução. O site não afirma atendimento internacional.

| Página | PT | EN | ES | FR |
| --- | --- | --- | --- | --- |
| Início | `/` | `/en/` | `/es/` | `/fr/` |
| O que fazemos | `/o-que-fazemos/` | `/en/what-we-do/` | `/es/que-hacemos/` | `/fr/ce-que-nous-faisons/` |
| Como trabalhamos | `/como-trabalhamos/` | `/en/how-we-work/` | `/es/como-trabajamos/` | `/fr/comment-nous-travaillons/` |
| Ideias | `/ideias/` | `/en/ideas/` | `/es/ideas/` | `/fr/idees/` |
| Sobre | `/sobre/` | `/en/about/` | `/es/acerca/` | `/fr/a-propos/` |
| Conversar | `/contato/` | `/en/contact/` | `/es/contacto/` | `/fr/contact/` |

As rotas antigas (`/atuacao/`, `/estudos/`, `/briefing/`, `/casos/`, `/livro/` e os equivalentes com prefixo) respondem com uma página que aponta para o endereço novo, com canonical. Não devolvem 404.

## Ideias

Artigos e posts ficam na mesma lista, em `content/copy/estudos.json` e `content/copy/briefings.json`. Cada item tem `format` (`artigo` ou `post`), `theme` (`estrategia`, `ia`, `financas`, `governanca`, `setores`), `status` (`published` ou `draft`) e `hostFullText`.

O cartão mostra formato, data, título, trecho e tema, com link para o original. O corpo fica nos dados. A página de leitura no site só é gerada quando `hostFullText` está ligado. Item sem `status` continua publicado. Item `draft` não entra no site.

## Importar do LinkedIn

O LinkedIn não tem API pública para posts de perfil. O painel não busca a página no navegador. Ele grava `content/linkedin-queue.json`. A Action `Import LinkedIn` lê a fila no push, no disparo manual e uma vez por dia, pega os metadados públicos e grava o item como **rascunho**. O token fino atual (Contents: Read and write, Actions: Read) basta.

1. Entre no `/admin`, em Publicações, e cole as URLs em Importar do LinkedIn.
2. Escolha Artigos ou Posts e clique em Colocar na fila.
3. Quando a Action terminar, o item aparece em Rascunhos. Ele só vai ao ar depois de «Aprovar e publicar» e de «Publicar».

Se a busca falhar, o item fica com a URL e a marca de preenchimento manual, ainda como rascunho. Um feed RSS opcional vai no campo do formulário no painel e só entra no cron se for gravado com Publicar.

## Referências

`content/copy/references.json` começa vazio. A faixa da home e de Sobre só aparece quando há um item com `authorized: true` e nome preenchido. Cada item tem nome, logo, relação (`experiencia`, `projeto` ou `cliente`) e o flag de autorização. Não preencha nome nem logo sem autorização.

## Formulário de contato

O envio usa o Web3Forms. `content/copy/form.json` guarda o endpoint `https://api.web3forms.com/submit` e a access key pública. A aba Formulário do painel mostra os dois. As mensagens chegam em otavio.berti@ouvertestrategias.com.br. O assunto é «Contato pelo site — OUVERT». Se o envio falhar, a página avisa e o e-mail continua visível.

Telefone e WhatsApp ficam em `content/copy/identity.json`. Vazios, não aparecem. Texto com `[PENDENTE]` também não aparece.

## Painel `/admin`

A senha não fica no repositório: o build lê `ADMIN_PASSWORD_HASH`. Sem essa variável, o painel recusa o login. No painel dá para editar a copy nos quatro idiomas, os setores (título, texto, pontos, imagem e texto alternativo), os temas, os flags de cada publicação, a aprovação de rascunhos, as referências e o endpoint do formulário.

O painel pede um token do GitHub com escrita no repositório. O token fica só no navegador. Publicar grava os JSON em `content/copy/`. Não grava senha.

## Senha do painel `/admin`

`ADMIN_PASSWORD_HASH` é o SHA-256 da senha, em hexadecimal (64 caracteres). Não é a senha em texto. Se o valor falta, está vazio ou não tem esse formato, o painel recusa qualquer login e o build segue com o painel fechado.

O site é um export estático (`output: "export"`). O Next lê a variável na hora do `npm run build` e, quando ela existe, o hash entra na página gerada. A senha em texto não entra no repositório.

Para trocar a senha, gere outro hash e publique de novo. O secret do repositório ganha quando existe; sem ele, o Pages usa o hash escrito no workflow.

```bash
read -s P; printf '%s' "$P" | shasum -a 256; unset P
```

O valor são os 64 caracteres hexadecimais. Ignore o traço no fim da linha.

- **GitHub Pages.** O passo de build em `.github/workflows/pages.yml` usa `secrets.ADMIN_PASSWORD_HASH` se esse secret existir. Se não existir, usa o hash que está na mesma linha. Para trocar sem secret, substitua esse hash no workflow e envie o commit ao `main`. Para trocar pelo secret: Settings → Secrets and variables → Actions → secret de nome `ADMIN_PASSWORD_HASH`.
- **Vercel.** O projeto → Settings → Environment Variables. Nome: `ADMIN_PASSWORD_HASH`. Valor: só o hash. Marque Production e, se o painel precisar abrir em preview, Preview também. Salve e faça um deploy novo.
- **No computador.** O mesmo nome vai em `.env.local` (o Git ignora esse arquivo; há um modelo vazio em `.env.example`).

## Medição

Cliques em LinkedIn, no pedido de conversa e no menu disparam o evento de navegador `ouvert:event`, com `detail.name`. Não há script de analytics de terceiros.

## Metadados

Título e descrição saem do dicionário de cada idioma. `app/sitemap.ts` lista as rotas novas nos quatro idiomas. `app/robots.ts` libera o site e fecha `/admin`.

## Publicação

Produção: [https://www.ouvertestrategias.com.br/](https://www.ouvertestrategias.com.br/). O workflow em `.github/workflows/pages.yml` publica o branch `main` no GitHub Pages. O backup anterior a esta versão está no branch `pre-v2-2026-12-08`.

`public/CNAME` leva o domínio. `public/.nojekyll` impede o Jekyll de ignorar `_next`.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS

Marca: wordmark e selo em `public/brand/`.
