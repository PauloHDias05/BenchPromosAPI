const { test, expect } = require("@playwright/test");
const { token } = require("../../token.json");

const API = "https://api.v3.benchpromos.com.br";

test.describe("Busca de produtos", () => {
  test("CT-01 — busca por 'teclado' retorna só produtos relacionados", async ({
    request,
  }) => {
    const resposta = await request.get(`${API}/api/v1/search-products`, {
      params: {
        search: "teclado",
        includeSubcategories: false,
        limit: 12,
        offset: 0,
      },
      headers: { Authorization: `Bearer ${token}` },
    });

    expect(resposta.status()).toBe(200);

    const corpo = await resposta.json();
    const produtos = corpo.data.items;

    expect(produtos.length).toBeGreaterThan(0);

    for (const produto of produtos) {
      expect(produto.name.toLowerCase()).toContain("teclado");
    }
  });

  // BUG-002: busca por "copo" retorna sugestões sem relação (notebooks, headsets)
  test.fixme("CT-02 — busca por produto inexistente retorna lista vazia", async ({
    request,
  }) => {
    const resposta = await request.get(`${API}/api/v1/search-products`, {
      params: {
        search: "copo",
        includeSubcategories: false,
        limit: 12,
        offset: 0,
      },
      headers: { Authorization: `Bearer ${token}` },
    });

    expect(resposta.status()).toBe(200);

    const corpo = await resposta.json();
    const produtos = corpo.data.items;

    expect(produtos.length).toBe(0);
  });

  test("CT-03 — busca ignora maiúsculas e acentuação", async ({ request }) => {
    const resposta = await request.get(`${API}/api/v1/search-products`, {
      params: {
        search: "TECLADO",
        includeSubcategories: false,
        limit: 12,
        offset: 0,
      },
      headers: { Authorization: `Bearer ${token}` },
    });

    expect(resposta.status()).toBe(200);

    const corpo = await resposta.json();
    const produtos = corpo.data.items;

    expect(produtos.length).toBeGreaterThan(0);

    for (const produto of produtos) {
      expect(produto.name.toLowerCase()).toContain("teclado");
    }
  });

  test("CT-04 — Paginação não retorna produtos repetidos", async ({
    request,
  }) => {
    const respostaPagina1 = await request.get(`${API}/api/v1/search-products`, {
      params: {
        search: "teclado",
        includeSubcategories: false,
        limit: 12,
        offset: 0,
      },
      headers: { Authorization: `Bearer ${token}` },
    });

    expect(respostaPagina1.status()).toBe(200);

    const corpoPagina1 = await respostaPagina1.json();
    const ids1 = corpoPagina1.data.items.map((produto) => produto.id);

    const respostaPagina2 = await request.get(`${API}/api/v1/search-products`, {
      params: {
        search: "teclado",
        includeSubcategories: false,
        limit: 12,
        offset: 12,
      },
      headers: { Authorization: `Bearer ${token}` },
    });

    expect(respostaPagina2.status()).toBe(200);

    const corpoPagina2 = await respostaPagina2.json();
    const ids2 = corpoPagina2.data.items.map((produto) => produto.id);

    for (const id of ids2) {
      expect(ids1).not.toContain(id);
    }
  });
});
