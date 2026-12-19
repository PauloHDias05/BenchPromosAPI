const { test, expect } = require("@playwright/test");
const { token } = require("../../token.json");

const API = "https://api.v3.benchpromos.com.br";
const CATEGORIA = "01a21a76-6f9d-7000-bdd2-39d61adc54b8";

function payloadPost(sobrescrever = {}) {
  return {
    title: "teste api",
    categoryId: CATEGORIA,
    body: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "teste desc via api" }],
        },
      ],
    },
    imageUrls: [],
    videoUrl: null,
    manualProductIds: [],
    ...sobrescrever,
  };
}

test.describe("Fórum", () => {
  test("CT-05 — Criar post valido", async ({ request }) => {
    const resposta = await request.post(`${API}/api/v1/forum/posts`, {
      headers: { Authorization: `Bearer ${token}` },
      data: payloadPost(),
    });
    expect(resposta.status()).toBe(201);
    const corpo = await resposta.json();
    const idpost = corpo.data.id;

    const excluir = await request.delete(
      `${API}/api/v1/forum/posts/${idpost}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    expect(excluir.status()).toBe(200);
  });

  test("CT-06 — Criar post sem autenticação", async ({ request }) => {
    const resposta = await request.post(`${API}/api/v1/forum/posts`, {
      data: payloadPost(),
    });
    expect(resposta.status()).toBe(401);
  });

  // BUG: título vazio retorna 500 em vez de 400 — ver BUG-001-api-forum-500-campo-vazio.md
  test.fixme("CT-07 — Criar post sem título", async ({ request }) => {
    const resposta = await request.post(`${API}/api/v1/forum/posts`, {
      headers: { Authorization: `Bearer ${token}` },
      data: payloadPost({ title: "" }),
    });
    expect(resposta.status()).toBe(400);
  });

  test("CT-08 — Criar post com categoria inexistente", async ({ request }) => {
    const resposta = await request.post(`${API}/api/v1/forum/posts`, {
      headers: { Authorization: `Bearer ${token}` },
      data: payloadPost({
        categoryId: "00000000-0000-0000-0000-000000000000",
      }),
    });
    expect(resposta.status()).toBe(404);
  });

  // BUG: body vazio retorna 500 em vez de 201 — ver BUG-001-api-forum-500-campo-vazio.md
  test.fixme("CT-09 — Criar post com body vazio", async ({ request }) => {
    const resposta = await request.post(`${API}/api/v1/forum/posts`, {
      headers: { Authorization: `Bearer ${token}` },
      data: payloadPost({
        body: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: null }],
            },
          ],
        },
      }),
    });
    expect(resposta.status()).toBe(201);

    const corpo = await resposta.json();
    const idpost = corpo.data.id;

    const excluir = await request.delete(
      `${API}/api/v1/forum/posts/${idpost}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    expect(excluir.status()).toBe(200);
  });

  test("CT-10 — Criar post citando produto", async ({ request }) => {
    const resposta = await request.get(`${API}/api/v1/search-products`, {
      params: {
        search: "notebook",
        includeSubcategories: false,
        limit: 1,
        offset: 0,
      },
      headers: { Authorization: `Bearer ${token}` },
    });

    expect(resposta.status()).toBe(200);

    const corpo = await resposta.json();
    const idproduto = corpo.data.items[0].id;

    const resposta2 = await request.post(`${API}/api/v1/forum/posts`, {
      headers: { Authorization: `Bearer ${token}` },
      data: payloadPost({ manualProductIds: [idproduto] }),
    });
    expect(resposta2.status()).toBe(201);
    const corpo2 = await resposta2.json();

    const excluir = await request.delete(
      `${API}/api/v1/forum/posts/${corpo2.data.id}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    expect(excluir.status()).toBe(200);
  });

  test("CT-11 — Listar posts do fórum", async ({ request }) => {
    const resposta = await request.get(`${API}/api/v1/forum/posts`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(resposta.status()).toBe(200);

    const corpo = await resposta.json();
    const posts = corpo.data;

    expect(Array.isArray(posts)).toBe(true);
    expect(posts.length).toBeGreaterThan(0);

    for (const post of posts) {
      expect(post.id).toBeTruthy();
      expect(post.title).toBeTruthy();
    }
  });
});
