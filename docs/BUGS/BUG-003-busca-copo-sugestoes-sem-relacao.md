# BUG-003 — Busca por "copo" retorna sugestões sem relação

**Projeto:** BenchPromos — Testes de API (Playwright `request`)
**Endpoint:** `GET https://api.v3.benchpromos.com.br/api/v1/search-products?search=copo`
**Severidade:** Média
**Prioridade:** Média
**Status:** Aberto — reproduzido em 2026-12-18
**Caso relacionado:** CT-02 (`tests/api/busca.spec.js`)

## Resumo

Ao buscar por um produto que a loja não vende ("copo"), a busca retorna sugestões sem nenhuma relação com o termo — notebooks, headsets, entre outros — em vez de lista vazia ou resultados relacionados.

## Como reproduzir

1. Enviar `GET /api/v1/search-products` com `search=copo`, `includeSubcategories=false`, `limit=12`, `offset=0`, autenticado.
2. Observar os itens retornados em `corpo.data.items`.

**Resultado esperado:** lista vazia (produto inexistente na loja) ou apenas itens relacionados a "copo".
**Resultado obtido:** 200 com itens sem relação com o termo (notebooks, headsets etc.).

## Evidência de que não é o teste

- O mesmo endpoint com termo existente funciona: CT-01 ("teclado") retorna só teclados, CT-03 ignora maiúsculas/acentos e CT-04 pagina sem repetir.
- O comportamento é consistente com o BUG-001 das sugestões da tela (busca "Teclado" sugerindo Notebook/PC Gamer), indicando que a relevância da busca não filtra termos sem correspondência.
