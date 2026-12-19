const API = "https://api.v3.benchpromos.com.br";

async function CriarAlerta(request, token) {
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
  return resposta;
}

module.exports = { CriarAlerta };
