async function login(request) {
  const API = "https://api.v3.benchpromos.com.br";
  const email = process.env.EMAIL;
  const senha = process.env.SENHA;

  const resposta = await request.post(`${API}/api/auth/sign-in/email`, {
    data: {
      email: email,
      password: senha,
    },
  });

  if (resposta.status() !== 200) {
    throw new Error(`Login falhou com status ${resposta.status()}`);
  }

  return resposta.headers()["set-auth-token"];
}

module.exports = { login };
