const { request } = require("@playwright/test");
const fs = require("fs");

module.exports = async () => {
  const ctx = await request.newContext();
  const resposta = await ctx.post(
    "https://api.v3.benchpromos.com.br/api/auth/sign-in/email",
    {
      data: {
        email: process.env.EMAIL,
        password: process.env.SENHA,
      },
    },
  );

  if (resposta.status() !== 200) {
    throw new Error(`Login no globalSetup falhou: ${resposta.status()}`);
  }

  const token = resposta.headers()["set-auth-token"];
  fs.writeFileSync("token.json", JSON.stringify({ token }));
  await ctx.dispose();
};
