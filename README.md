# Bellafit

App de treino feminino. Funciona sem banco de dados e sem configuração: importe na Vercel e pronto.
O login usa nome e e-mail, e os dados ficam no aparelho de cada pessoa.

## Ativar a IA de calorias (opcional)
Na Vercel, em *Settings > Environment Variables*, adicione e depois faça *Redeploy*:
- `ANTHROPIC_API_KEY`: chave criada em platform.claude.com (paga por uso; defina um limite de gasto)
- `CODIGO_IA`: código com 8 caracteres ou mais, pedido na tela Calorias IA

A versão com banco de dados e contas com senha está no histórico do Git (primeiro commit do app).
