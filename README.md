# enseada.studio — loja

Loja de uma página: a campanha de abertura, a coleção inteira (10 modelos,
tamanho único), a foto editorial do look, o bloco sobre a marca e o rodapé.
Cada peça abre num painel lateral (desktop) ou em tela cheia (celular), com
link próprio para mandar no Instagram e no WhatsApp.

Next.js 16 · TypeScript · Tailwind CSS v4.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # build de produção
npm start
```

---

## Onde editar cada coisa

| O que | Arquivo |
|---|---|
| **Preços, estoque, cores, SKU, medidas, tecido** | `src/data/catalog.ts` |
| **Textos da marca** (abertura, sobre, rodapé, contato) | `src/data/content.ts` |
| **Fotos** | `public/fotos/` |
| **Frete** | `src/lib/frete.ts` |
| **Pagamento** | `src/lib/pagamento.ts` |
| **Cores e tipografia** | `src/app/globals.css` (bloco `@theme`) |
| **Ordem da home e onde entra a foto editorial** | `src/components/Loja.tsx` e `MODELOS_ANTES_DO_EDITORIAL` no catálogo |

### Preço e estoque

Tudo em `src/data/catalog.ts`. Preço **sempre em centavos** (`48900` = R$ 489,00).
Estoque por variante de cor; `estoque: 0` deixa a cor esgotada — ela continua
visível, riscada e sem botão de compra, na vitrine e no painel.

```ts
{
  slug: "camisa-marina",
  nome: "Camisa Marina",
  precoCentavos: 48900,
  variantes: [
    { cor: "cru",       sku: "ENS-CAM-MAR-CRU", estoque: 8 },
    { cor: "areia",     sku: "ENS-CAM-MAR-ARE", estoque: 0 },  // esgotada
    { cor: "azul-mare", sku: "ENS-CAM-MAR-AZM", estoque: 3 },
  ],
}
```

Para acrescentar uma cor nova à coleção, cadastre-a antes em `CORES` (nome e
amostra) e depois use o slug na variante.

### Medidas, tecido, composição e caimento

Estão como `null` de propósito — a loja mostra "a confirmar°" até a marca
mandar os valores reais. Basta trocar `null` pelo texto:

```ts
tecido: "Linho lavado",
composicao: "100% linho",
caimento: "Amplo; a modelo tem 1,72 m e veste tamanho único",
medidas: [
  { rotulo: "Busto", valor: "118 cm" },
  { rotulo: "Comprimento", valor: "72 cm" },
],
```

### Fotos

Caminho fixo, por convenção:

```
public/fotos/<slug-do-modelo>/<slug-da-cor>-<frente|costas|detalhe>.jpg
public/fotos/campanha/abertura-desktop.jpg    # 16:9
public/fotos/campanha/abertura-mobile.jpg     # 4:5
public/fotos/campanha/peca-1.png .. peca-3.png  # recortes com transparência do hero
public/fotos/campanha/look-editorial.jpg      # 4:5
```

Fotos de peça em **3:4** (1080×1440 é suficiente — o Next gera WebP/AVIF e os
tamanhos menores sozinho). Mantendo os nomes, não é preciso mexer em código.

### Textos

`src/data/content.ts` marca a origem de cada texto:

- `marca(...)` — texto real (veio do Instagram da marca);
- `provisorio(...)` — demonstração, aparece com um `°` discreto na loja.

Quando tudo estiver real, troque `provisorio` por `marca` e a faixa de aviso
do topo some junto com o provedor de pagamento configurado.

---

## O que falta configurar para vender

### 1. Pagamento (obrigatório)

Hoje a loja está em **modo demonstração**: o pedido é validado de verdade
(preço e estoque relidos do catálogo no servidor, frete calculado), mas nada
é cobrado e **nenhuma confirmação de pagamento é exibida**.

Para ligar:

1. Copie `.env.example` para `.env.local` e preencha `PAGAMENTO_PROVEDOR` e
   `PAGAMENTO_TOKEN`.
2. Implemente `provedorReal()` em `src/lib/pagamento.ts` (Mercado Pago,
   Pagar.me, Stripe…). Devolva `status: "pendente"` com `urlPagamento` ou
   `pixCopiaECola`.
3. Crie `src/app/api/pagamento/webhook/route.ts` e marque o pedido como pago
   **só quando o webhook do provedor confirmar**. A tela de confirmação está
   presa a `status === "pago"` justamente por isso.

Assim que as variáveis existirem, a faixa de aviso do topo e o bloco de
demonstração do checkout somem sozinhos.

### 2. Frete (obrigatório)

`src/lib/frete.ts` tem uma tabela **provisória** por faixa de CEP. Troque
`calcularFrete` pela chamada da transportadora (Melhor Envio, Correios,
Frenet). A assinatura pode continuar a mesma — o checkout e a API já a usam.

### 3. Pedidos e baixa de estoque (obrigatório)

Não existe banco: o estoque vive no `catalog.ts` e não baixa sozinho depois
da venda. Antes de abrir a loja, ligue o catálogo a um banco ou a um painel
(Sanity, Supabase, Shopify headless…) e dê baixa no webhook de pagamento.

### 4. Conteúdo (obrigatório)

Fotos, medidas, composição, história da marca, políticas de troca e entrega.
Tudo que estiver com `°` ainda é demonstração.

### 5. Opcionais

- `NEXT_PUBLIC_SITE_URL` com o domínio real (links de compartilhamento e Open Graph).
- Analytics e pixel.
- E-mail transacional de confirmação do pedido.

---

## Como a loja funciona por dentro

- **Catálogo centralizado** (`src/data/catalog.ts`) — a vitrine, o painel, a
  sacola, o checkout e a API leem todos do mesmo lugar.
- **Links diretos** — `/peca/<slug>?cor=<cor>` é uma rota estática por modelo,
  com Open Graph próprio. Abrir uma peça pela vitrine usa `history.pushState`,
  sem navegar: por isso a posição da vitrine nunca se perde ao fechar o painel.
- **Sacola** — guardada em `localStorage` (`enseada.sacola.v1`), só `sku` e
  quantidade; preço e foto saem do catálogo. SKU que sumir do catálogo é
  descartado na leitura.
- **Preço no servidor** — `POST /api/checkout` ignora qualquer preço vindo do
  navegador e recalcula tudo pelo catálogo, conferindo estoque antes de abrir
  a cobrança.
- **Acessibilidade** — seletor de cor é um `radiogroup` de verdade (setas
  navegam, cada amostra tem nome falado, esgotado tem risco além da cor);
  painéis prendem o foco, fecham no Esc e devolvem o foco para quem abriu; as
  fotos ficam em quadros de proporção fixa, então trocar de cor não mexe no
  layout.

## Imagens provisórias

`scripts/gen_placeholders.py` gera todas as imagens de demonstração
(composições vetoriais no estilo *ghost mannequin*, sem foto real):

```bash
python scripts/gen_placeholders.py
```

Quando as fotos reais chegarem, apague `public/fotos/` e ponha as de verdade
com os mesmos nomes — o script deixa de ser necessário.
