const { test, expect } = require("@playwright/test");
const { CriarAlerta } = require("../../helpers/criar-alerta");
const { token } = require("../../token.json");

const API = "https://api.v3.benchpromos.com.br";

test.describe("Alertas", () => {
  test("CT-16 Acompanhar produto e Excluir", async ({ request }) => {
    const buscaProduto = await request.get(`${API}/api/v1/search-products`, {
      params: {
        search: "teclado",
      },
      headers: { Authorization: `Bearer ${token}` },
    });
    const produtos = await buscaProduto.json();
    const idProduto = produtos.data.items[2].id;

    const resposta = await request.post(`${API}/api/v1/product-watches`, {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        productId: idProduto,
        ruleType: "ANY_DROP",
      },
    });
    expect(resposta.status()).toBe(200);

    const corpo = await resposta.json();
    const iddelete = corpo.data.id;

    const excluir = await request.delete(
      `${API}/api/v1/product-watches/${iddelete}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    expect(excluir.status()).toBe(200);
  });

  test("CT-17 Acompanhar o mesmo produto 2 vezes", async ({ request }) => {
    const primeira = await CriarAlerta(request, token);
    expect(primeira.status()).toBe(200);

    const segunda = await CriarAlerta(request, token);
    expect(segunda.status()).toBe(409);

    const corpo = await primeira.json();
    const excluir = await request.delete(
      `${API}/api/v1/product-watches/${corpo.data.id}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    expect(excluir.status()).toBe(200);
  });
});
