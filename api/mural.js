import { q, rota, usuarioDa, dentroDoLimite } from '../lib/db.js';

export default rota(async (req, res) => {
  const u = await usuarioDa(req);
  if (!u) return res.status(401).json({ erro: 'Entre novamente' });
  const admin = u.email === (process.env.ADMIN_EMAIL || '').toLowerCase();
  if (req.method === 'POST') {
    const texto = String(req.body?.texto || '').trim().slice(0, 280);
    if (!texto) return res.status(400).json({ erro: 'Escreva uma mensagem' });
    if (!(await dentroDoLimite('mural:' + u.id, new Date().toISOString().slice(0, 10), 20))) return res.status(429).json({ erro: 'Limite de mensagens de hoje atingido' });
    await q(`insert into mural(usuario,texto) values($1,$2)`, [u.id, texto]);
  } else if (req.method === 'DELETE') {
    await q(`delete from mural where id=$1 and (usuario=$2 or $3)`, [Number(req.body?.id) || 0, u.id, admin]);
  } else if (req.method !== 'GET') return res.status(405).end();
  const posts = await q(`select m.id, u.nome, m.texto, (m.usuario=$1 or $2) as apagavel from mural m join usuarios u on u.id=m.usuario order by m.id desc limit 50`, [u.id, admin]);
  res.status(200).json({ posts });
});
