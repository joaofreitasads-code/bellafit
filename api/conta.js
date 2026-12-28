import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { q, rota, usuarioDa, abrirSessao, fecharSessao, dentroDoLimite } from '../lib/db.js';

const scrypt = promisify(crypto.scrypt);
const gerarHash = async (senha, sal = crypto.randomBytes(16).toString('hex')) => sal + ':' + (await scrypt(senha, sal, 64)).toString('hex');
const confere = async (senha, guardado) => crypto.timingSafeEqual(Buffer.from(await gerarHash(senha, guardado.split(':')[0])), Buffer.from(guardado));
const publico = u => ({ id: u.id, nome: u.nome, email: u.email });

export default rota(async (req, res) => {
  if (req.method === 'GET') return res.status(200).json({ usuario: await usuarioDa(req) });
  if (req.method !== 'POST') return res.status(405).end();
  const b = req.body || {};
  if (b.acao === 'sair') { await fecharSessao(req, res); return res.status(200).json({}); }

  const senha = String(b.senha || '');
  if (b.acao === 'excluir') {
    const u = await usuarioDa(req);
    if (!u) return res.status(401).json({ erro: 'Entre novamente' });
    const [r] = await q(`select senha from usuarios where id=$1`, [u.id]);
    if (!(await confere(senha, r.senha))) return res.status(403).json({ erro: 'Senha incorreta' });
    await q(`delete from usuarios where id=$1`, [u.id]);
    await fecharSessao(req, res);
    return res.status(200).json({});
  }

  const email = String(b.email || '').trim().toLowerCase().slice(0, 120);
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ erro: 'E-mail inválido' });
  if (senha.length < 8 || senha.length > 200) return res.status(400).json({ erro: 'A senha precisa de pelo menos 8 caracteres' });
  const hora = new Date().toISOString().slice(0, 13);
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',')[0];
  if (!(await dentroDoLimite('login:' + email, hora, 10)) || !(await dentroDoLimite('ip:' + ip, hora, 60)))
    return res.status(429).json({ erro: 'Muitas tentativas. Tente daqui a uma hora.' });

  if (b.acao === 'criar') {
    const nome = String(b.nome || '').trim().slice(0, 60);
    if (!nome) return res.status(400).json({ erro: 'Digite seu nome' });
    if (process.env.CADASTRO_ABERTO !== 'sim' && (!process.env.CODIGO_CONVITE || b.convite !== process.env.CODIGO_CONVITE))
      return res.status(403).json({ erro: 'Código de convite inválido' });
    const [u] = await q(`insert into usuarios(nome,email,senha) values($1,$2,$3) on conflict(email) do nothing returning id,nome,email`, [nome, email, await gerarHash(senha)]);
    if (!u) return res.status(409).json({ erro: 'Já existe conta com este e-mail' });
    await abrirSessao(res, u.id);
    return res.status(200).json({ usuario: u });
  }

  const [u] = await q(`select * from usuarios where email=$1`, [email]);
  if (!u || !(await confere(senha, u.senha))) return res.status(401).json({ erro: 'E-mail ou senha incorretos' });
  await abrirSessao(res, u.id);
  res.status(200).json({ usuario: publico(u) });
});
