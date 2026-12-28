import { q, rota, usuarioDa } from '../lib/db.js';

export default rota(async (req, res) => {
  const u = await usuarioDa(req);
  if (!u) return res.status(401).json({ erro: 'Entre novamente' });
  if (req.method === 'GET') {
    const [r] = await q(`select estado from usuarios where id=$1`, [u.id]);
    return res.status(200).json(r.estado);
  }
  if (req.method !== 'PUT') return res.status(405).end();
  const texto = JSON.stringify(req.body);
  if (!req.body || typeof req.body !== 'object' || texto.length > 2_000_000) return res.status(413).json({ erro: 'Dados grandes demais. Exclua uma foto.' });
  await q(`update usuarios set estado=$2 where id=$1`, [u.id, texto]);
  res.status(200).json({});
});
