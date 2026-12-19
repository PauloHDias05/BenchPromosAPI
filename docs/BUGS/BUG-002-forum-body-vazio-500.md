# BUG-002 — Criar post com body vazio retorna 500

**Projeto:** BenchPromos — Testes de API (Playwright `request`)
**Endpoint:** `POST https://api.v3.benchpromos.com.br/api/v1/forum/posts`
**Severidade:** Alta
**Prioridade:** Alta
**Status:** Aberto — reproduzido em 2026-12-17 e confirmado isolado em 2026-12-18
**Caso relacionado:** CT-09 (`tests/api/forum-api.spec.js`)

## Resumo

Ao criar post no fórum com body vazio, a API retorna **500 Internal Server Error**. O body é opcional — post só com título é válido — então o esperado é a criação funcionar com 201.

## Como reproduzir

Pré-condição: usuário autenticado (token obtido via `POST /api/auth/sign-in/email`, header `set-auth-token`), enviado como `Authorization: Bearer <token>`.

1. Enviar `POST /api/v1/forum/posts` com título e categoria válidos e body sem texto.
2. Observar o status da resposta.

**Resultado esperado:** `201 Created` — o body é opcional, post só com título é válido.
**Resultado obtido:** `500 Internal Server Error`.

## Evidência de que não é o teste

- Os cenários vizinhos passam no mesmo endpoint: CT-05 (criar válido, 201), CT-06 (sem autenticação, 401), CT-08 (categoria inexistente, 404) e CT-10 (citar produto, 201).
- O CT-09 falha também **executado isoladamente** (confirmado em 2026-12-18), o que descarta interferência entre testes e rajada de requisições como causa.
- Indica que o backend não trata body vazio/ausente e quebra com exceção em vez de criar o post.
