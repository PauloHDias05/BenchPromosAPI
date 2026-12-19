const { test, expect } = require("@playwright/test");

const API = "https://api.v3.benchpromos.com.br";
const email = process.env.EMAIL;
const senha = process.env.SENHA;

test.describe("Autenticação e conta", () => {
  let token;

  test("CT-12 Login válido retorna sessão", async ({ request }) => {
    const Login = await request.post(`${API}/api/auth/sign-in/email`, {
      data: {
        email: email,
        password: senha,
      },
    });
    expect(Login.status()).toBe(200);
    const corpo = await Login.json();
    token = Login.headers()["set-auth-token"];
  });

  test("CT-13 Login com senha incorreta", async ({ request }) => {
    const login = await request.post(`${API}/api/auth/sign-in/email`, {
      data: {
        email: email,
        password: "senha_incorreta",
      },
    });
    expect(login.status()).toBe(401);
  });

  test("CT-14 Rota protegida sem autenticação", async ({ request }) => {
    const resposta = await request.get(`${API}/api/v1/billing/me`);
    expect(resposta.status()).toBe(401);
  });

  test("CT-15 Autenticação com token válido retorna dados do usuário", async ({
    request,
  }) => {
    const resposta = await request.get(`${API}/api/auth/get-session`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(resposta.status()).toBe(200);
    const corpo = await resposta.json();
    expect(corpo.user.email).toBe(email);
    expect(corpo.user.name).toBeTruthy();
  });
});
