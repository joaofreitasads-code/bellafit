import pg from 'pg';
import crypto from 'node:crypto';

let pool, pronto;
const SCHEMA = `
create table if not exists usuarios(id serial primary key, nome text not null, email text unique not null, senha text not null, estado jsonb not null default '{}', criado timestamptz not null default now());
create table if not exists sessoes(token text primary key, usuario int not null references usuarios(id) on delete cascade, expira timestamptz not null);
create table if not exists mural(id serial primary key, usuario int not null references usuarios(id) on delete cascade, texto text not null, criado timestamptz not null default now());
create table if not exists contadores(chave text not null, janela text not null, total int not null default 0, primary key(chave, janela));
`;

export async function q(sql, params) {
  pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
  pronto ??= pool.query(SCHEMA).catch(e => { pronto = null; throw e; });
  await pronto;
  return (await pool.query(sql, params)).rows;
}

// soma 1 ao contador e diz se ainda está dentro do limite
export async function dentroDoLimite(chave, janela, limite) {
  const [r] = await q(`insert into contadores values($1,$2,1) on conflict(chave,janela) do update set total=contadores.total+1 returning total`, [chave, janela]);
  return r.total <= limite;
}

const hashToken = t => crypto.createHash('sha256').update(t).digest('hex');
const lerCookie = req => /(?:^|;\s*)bf=([a-f0-9]{64})/.exec(req.headers.cookie || '')?.[1];
const cookie = (valor, idade) => `bf=${valor}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${idade}${process.env.VERCEL ? '; Secure' : ''}`;

export async function abrirSessao(res, usuario) {
  const token = crypto.randomBytes(32).toString('hex');
  await q(`delete from sessoes where expira < now()`);
  await q(`insert into sessoes values($1,$2,now()+interval '30 days')`, [hashToken(token), usuario]);
  res.setHeader('Set-Cookie', cookie(token, 30 * 86400));
}
export async function fecharSessao(req, res) {
  const t = lerCookie(req);
  if (t) await q(`delete from sessoes where token=$1`, [hashToken(t)]);
  res.setHeader('Set-Cookie', cookie('', 0));
}
export async function usuarioDa(req) {
  const t = lerCookie(req);
  if (!t) return null;
  const [u] = await q(`select u.id,u.nome,u.email from sessoes s join usuarios u on u.id=s.usuario where s.token=$1 and s.expira>now()`, [hashToken(t)]);
  return u || null;
}

// envolve cada rota: só aceita JSON nas escritas e nunca devolve detalhes internos
export const rota = fn => async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method !== 'GET' && !String(req.headers['content-type']).startsWith('application/json'))
      return res.status(415).json({ erro: 'Formato inválido' });
    await fn(req, res);
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: 'Erro no servidor. Tente novamente.' });
  }
};
