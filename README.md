# 🧪 BenchPromos — Testes de API

Suíte de testes de API do [BenchPromos](https://v3.benchpromos.com.br) com **Playwright** (`request`), cobrindo busca de produtos, fórum, autenticação e alertas de preço.

Os endpoints foram descobertos inspecionando o tráfego real do site no DevTools (Network → Fetch/XHR) e validados contra a API de produção, usando apenas a minha própria conta.

## 📋 Cobertura

## **17 casos de teste** — 14 aprovados e 3 reprovados por bugs reais da API, documentados e marcados com `test.fixme`:

| Área                 | Casos         | O que valida                                                                                  |
| -------------------- | ------------- | --------------------------------------------------------------------------------------------- |
| Busca de produtos    | CT-01 a CT-04 | Relevância dos resultados, maiúsculas/acentos, paginação sem repetição                        |
| Fórum                | CT-05 a CT-11 | Criar post, autenticação, validações de campo, categoria inexistente, citar produto, listagem |
| Autenticação e conta | CT-12 a CT-15 | Login válido/inválido, rota protegida, dados da sessão sem vazar senha                        |
| Alertas              | CT-16 e CT-17 | Acompanhar produto, duplicidade recusada (409), remoção                                       |

## 🐛 Bugs encontrados

| Bug                                                              | Caso  | Esperado                                         | Obtido                                      |
| ---------------------------------------------------------------- | ----- | ------------------------------------------------ | ------------------------------------------- |
| [BUG-001](docs/BUGS/BUG-001-forum-titulo-vazio-500.md)           | CT-07 | 400 ao criar post com título vazio               | **500**                                     |
| [BUG-002](docs/BUGS/BUG-002-forum-body-vazio-500.md)             | CT-09 | 201 ao criar post com body vazio (body opcional) | **500**                                     |
| [BUG-003](docs/BUGS/BUG-003-busca-copo-sugestoes-sem-relacao.md) | CT-02 | Lista vazia ao buscar produto inexistente        | Sugestões sem relação (notebooks, headsets) |

Os casos reprovados ficam com `test.fixme` referenciando o documento do bug: a suíte fica verde sem esconder o defeito, e quando a API for corrigida basta remover o `fixme`.

O plano completo, com resultado obtido de cada caso, está em [`docs/benchpromos-api-casos-de-teste.md`](docs/benchpromos-api-casos-de-teste.md).

## 🗂️ Estrutura

```
tests/
  api/
    busca.spec.js      # CT-01 a CT-04
    forum-api.spec.js  # CT-05 a CT-11
    conta.spec.js      # CT-12 a CT-15
    alertas.spec.js    # CT-16 e CT-17
helpers/
  auth.js              # login, retorna o token
  criar-alerta.js      # cria acompanhamento de produto
global-setup.js        # login único da suíte, grava token.json
docs/                  # plano de casos e documentos de bug
```

## ▶️ Como rodar

Pré-requisitos: Node.js instalado e uma conta no BenchPromos.

```bash
npm install
npx playwright install chromium
```

Crie um arquivo `.env` na raiz com as suas credenciais:

```
EMAIL=seu-email
SENHA=sua-senha
```

Rode a suíte:

```bash
npx playwright test tests/api
```

## ⚙️ Decisões técnicas

- **Login único via `globalSetup`**: a API limita logins repetidos (403/429/timeout em rajada). A suíte loga uma vez, grava o token em `token.json` (ignorado pelo Git) e todos os testes reusam. Só os casos que testam o próprio login (CT-12/CT-13) fazem login dentro do teste.
- **`workers: 1` e `retries: 0`**: testes contra API real com limite de requisições rodam em série e sem retry, para não multiplicar a rajada.
- **Limpeza nos próprios testes**: posts e acompanhamentos criados são removidos ao final de cada caso, usando o ID retornado na criação.
- **Credenciais fora do código**: e-mail e senha vêm do `.env`, nunca commitados.
