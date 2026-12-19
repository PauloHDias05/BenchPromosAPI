# Casos de Teste — API BenchPromos

> Base: `https://api.v3.benchpromos.com.br` · Front: `https://v3.benchpromos.com.br`
> Endpoints e nomes de campos devem ser confirmados na captura do DevTools (Network → Request URL / Payload / Response) antes de automatizar.
> Legenda: ⬜ Não executado · ✅ Aprovado · ❌ Reprovado · ⚠️ Bloqueado

## Busca de produtos

### CT-01 — Busca por termo retorna produtos relacionados

- **Prioridade:** Alta
- **Pré-condição:** API acessível; endpoint de busca capturado no Network
- **Passos:** GET no endpoint de busca com o parâmetro de termo = `teclado`
- **Resultado esperado:** 200; lista não vazia; todo título contém "teclado" (sem diferenciar maiúsculas)
- **Observação:** formaliza o BUG-001 — hoje a busca retorna Notebook/PC Gamer; se falhar, marcar `test.fixme` com referência ao bug
- **Resultado obtido:** 200; lista em `corpo.data.items` só com teclados reais (campo `name`) — na API o bug das sugestões não se reproduziu
- **Status:** ✅ Aprovado

### CT-02 — Busca por produto inexistente

- **Prioridade:** Alta
- **Pré-condição:** idem CT-01
- **Passos:** GET busca com termo = `copo`
- **Resultado esperado:** 200; todo título contém "copo"
- **Observação:** formaliza o BUG-003
- **Resultado obtido:** busca por "copo" retorna sugestões sem relação (notebooks, headsets, entre outros) — formaliza o BUG-002
- **Status:** ❌ Reprovado

### CT-03 — Busca ignora maiúsculas e acentos

- **Prioridade:** Média
- **Passos:** GET busca com `TECLADO`, `teclado` e termo acentuado equivalente
- **Resultado esperado:** mesmo conjunto de resultados nas variações
- **Resultado obtido:** mesmo conjunto de resultados nas variações
- **Status:** ✅ Aprovado

### CT-04 — Paginação não repete produtos

- **Prioridade:** Média
- **Pré-condição:** busca com mais resultados que uma página
- **Passos:** GET página 1 e página 2 do mesmo termo
- **Resultado esperado:** nenhum ID repetido entre as páginas
- **Resultado obtido:** nenhum ID repetido entre as páginas
- **Status:** ✅ Aprovado

## Fórum

### CT-05 — Criar post válido

- **Prioridade:** Alta
- **Pré-condição:** autenticado (token da própria conta via `.env`); payload capturado no DevTools
- **Passos:** POST criar post com `title`, `categoryId` válido, `body` (doc/paragraph/text), `imageUrls: []`, `videoUrl: null`, `manualProductIds: []`
- **Resultado esperado:** 201; resposta com o título enviado
- **Pós-condição:** apagar o post de teste
- **Resultado obtido:** 201; post criado em `POST /api/v1/forum/posts`
- **Status:** ✅ Aprovado

### CT-06 — Criar post sem autenticação

- **Prioridade:** Alta
- **Passos:** POST criar post sem header de autenticação
- **Resultado esperado:** 401
- **Resultado obtido:** 401
- **Status:** ✅ Aprovado

### CT-07 — Criar post com título vazio

- **Prioridade:** Média
- **Passos:** POST autenticado com `title: ""`
- **Resultado esperado:** 400 com mensagem de validação
- **Resultado obtido:** 500 Internal Server Error — falha também isolado; bug documentado em `BUG-001-api-forum-500-campo-vazio.md`
- **Status:** ❌ Reprovado

### CT-08 — Criar post com categoria inexistente

- **Prioridade:** Média
- **Passos:** POST autenticado com `categoryId` aleatório
- **Resultado esperado:** 400 ou 404
- **Resultado obtido:** 404
- **Status:** ✅ Aprovado

### CT-09 — Criar post com corpo vazio

- **Prioridade:** Média
- **Passos:** POST autenticado com `body` sem texto
- **Resultado esperado:** 201; body opcional
- **Resultado obtido:** 500 Internal Server Error — falha também isolado; bug documentado em `BUG-002-api-forum-500-campo-vazio.md`
- **Status:** ❌ Reprovado

### CT-10 — Criar post citando produto

- **Prioridade:** Baixa
- **Passos:** POST autenticado com `manualProductIds` contendo um ID real
- **Resultado esperado:** 201; post criado com o produto citado
- **Pós-condição:** apagar o post de teste
- **Resultado obtido:** 201; post criado com produto citado
- **Status:** ✅ Aprovado

### CT-11 — Listar posts do fórum

- **Prioridade:** Média
- **Passos:** GET na listagem de posts
- **Resultado esperado:** 200; lista com estrutura consistente (id, título, categoria)
- **Resultado obtido:** 200; lista direto em `corpo.data` (sem `items`), cada post com `id`, `slug`, `title`, `excerpt`, `category`, `author`
- **Status:** ✅ Aprovado

## Autenticação e conta

### CT-12 — Login válido retorna sessão

- **Prioridade:** Alta
- **Pré-condição:** credenciais da própria conta no `.env`
- **Passos:** POST login com e-mail e senha válidos
- **Resultado esperado:** 200; sessão/token retornado
- **Resultado obtido:** 200 em `POST /api/auth/sign-in/email`; token no header `set-auth-token`
- **Status:** ✅ Aprovado

### CT-13 — Login com senha incorreta

- **Prioridade:** Alta
- **Passos:** POST login com senha errada
- **Resultado esperado:** 400 ou 401, sem sessão criada
- **Resultado obtido:** login recusado, sem sessão criada
- **Status:** ✅ Aprovado

### CT-14 — Rota protegida sem autenticação

- **Prioridade:** Alta
- **Passos:** GET na rota de perfil (`me`) sem autenticação
- **Resultado esperado:** 401
- **Resultado obtido:** 401
- **Status:** ✅ Aprovado

### CT-15 — Perfil autenticado retorna os próprios dados

- **Prioridade:** Média
- **Passos:** GET `me` autenticado
- **Resultado esperado:** 200; dados correspondem à conta logada
- **Resultado obtido:** dados vêm de `GET /api/auth/get-session` (rotas de auth sem `v1`): `{ session, user: { name, email } }`, sem senha
- **Status:** ✅ Aprovado

## Alertas / produtos acompanhados

### CT-16 — Acompanhar produto

- **Prioridade:** Alta
- **Pré-condição:** autenticado; ID de produto real
- **Passos:** POST acompanhar produto
- **Resultado esperado:** 200 ou 201; produto aparece na lista de alertas
- **Pós-condição:** remover o acompanhamento
- **Resultado obtido:** 200 em `POST /api/v1/product-watches` com `{ productId, ruleType: "ANY_DROP" }`; resposta traz o acompanhamento com `id` próprio (`corpo.data.id`) e `active: true`; remoção via `DELETE /api/v1/product-watches/{corpo.data.id}` retorna 200 com `{ data: { deletedId } }`
- **Status:** ✅ Aprovado

### CT-17 — Acompanhar o mesmo produto duas vezes

- **Prioridade:** Média
- **Passos:** POST acompanhar o mesmo produto em sequência
- **Resultado esperado:** sem duplicar o alerta (idempotente ou erro tratado)
- **Resultado obtido:** segunda criação retorna 409 Conflict (duplicidade recusada, sem duplicar o alerta)
- **Status:** ✅ Aprovado

---

**Resumo:** 17 casos — Busca CT-01–04 · Fórum CT-05–11 · Autenticação CT-12–15 · Alertas CT-16–17
**Execução:** 14 aprovados · 3 reprovados (CT-02 — sugestões sem relação; CT-07, CT-09 — 500 do fórum)
**Cuidados:** só a própria conta; token/credenciais no `.env`, nunca commitados; apagar posts e acompanhamentos de teste; site real muda sem avisar — endpoint confirmado na captura antes de automatizar. Login repetido em rajada retorna 403/429/timeout — um login por teste.
