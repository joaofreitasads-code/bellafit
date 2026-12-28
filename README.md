# Bellafit: versão online

## Colocar no ar (pelo navegador)
1. **GitHub**: o código já está neste repositório. Se quiser escondê-lo, torne-o privado em *Settings > General > Change repository visibility*.
2. **Vercel** (vercel.com): *Add New > Project*, escolha o repositório. Framework: *Other*.
   O plano gratuito da Vercel é só para uso não comercial; para vender, use um plano pago.
3. **Banco**: no projeto, aba *Storage*, crie um Postgres (Neon). Isso preenche `DATABASE_URL`.
   As tabelas são criadas sozinhas no primeiro acesso.
4. **Chave da IA**: em platform.claude.com, adicione créditos, defina um limite de gasto e crie uma chave.
5. **Variáveis** (*Settings > Environment Variables*):
   - `ANTHROPIC_API_KEY`: a chave do passo 4
   - `CODIGO_CONVITE`: um código longo que só as alunas recebem
   - `ADMIN_EMAIL`: seu e-mail
   - `LIMITE_FOTOS`: fotos por aluna por dia (padrão 10)
6. *Deployments > Redeploy*.
7. Crie a sua conta com o `ADMIN_EMAIL` **antes** de divulgar o link (quem tiver essa conta modera o mural).

## Ainda não tem
- Recuperação de senha (precisa de um serviço de e-mail).
- Vídeos: coloque o link de um .mp4 no campo `video` em `public/data.js`.
- Cobrança das alunas.
- Termos de uso e política de privacidade (o app guarda medidas e fotos do corpo: a LGPD se aplica).
- Uso em dois aparelhos ao mesmo tempo: vale a última alteração salva.
