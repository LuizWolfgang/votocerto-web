import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { initDb } from "@/lib/db/init";
import pool from "@/lib/db/pool";
import { requireAuth } from "@/lib/auth";

function generateToken(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let token = "";
  for (let i = 0; i < 8; i++) token += chars[Math.floor(Math.random() * chars.length)];
  return token;
}

export async function GET(req: NextRequest) {
  await initDb();
  const auth = requireAuth(req);
  if (auth instanceof Response) return auth;

  const { rows } = await pool.query(`
    SELECT l.id, u.nome, u.cpf, u.email, u.telefone, u.whatsapp, u.endereco, u.status,
           l.regiao, l.coordenador_id, l.meta_apoiadores, l.meta_votos, l.invite_token, l.created_at,
           cu.nome AS coordenador_nome,
           (SELECT COUNT(*) FROM apoiadores a WHERE a.lider_id = l.id) AS total_apoiadores
    FROM lideres l
    JOIN users u ON u.id = l.user_id
    LEFT JOIN coordenadores c ON c.id = l.coordenador_id
    LEFT JOIN users cu ON cu.id = c.user_id
    ORDER BY u.nome
  `);

  return Response.json(rows.map((r) => ({
    id: r.id,
    nome: r.nome,
    cpf: r.cpf,
    email: r.email,
    telefone: r.telefone,
    whatsapp: r.whatsapp,
    endereco: r.endereco,
    status: r.status,
    regiao: r.regiao,
    coordenadorId: r.coordenador_id,
    coordenadorNome: r.coordenador_nome,
    metaApoiadores: r.meta_apoiadores,
    metaVotos: r.meta_votos,
    inviteToken: r.invite_token,
    totalApoiadores: parseInt(r.total_apoiadores),
    createdAt: r.created_at,
  })));
}

export async function POST(req: NextRequest) {
  await initDb();
  const auth = requireAuth(req, ["ADMIN", "COORDENADOR"]);
  if (auth instanceof Response) return auth;

  const body = await req.json();
  const { nome, cpf, email, telefone, whatsapp, endereco, status, regiao, coordenadorId, metaApoiadores, metaVotos } = body;

  if (!nome || !cpf || !email || !regiao) {
    return Response.json({ error: "Nome, CPF, email e região são obrigatórios" }, { status: 400 });
  }

  const hash = await bcrypt.hash("lider123", 10);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    let token = generateToken();
    let exists = await client.query("SELECT id FROM lideres WHERE invite_token = $1", [token]);
    while (exists.rows.length > 0) {
      token = generateToken();
      exists = await client.query("SELECT id FROM lideres WHERE invite_token = $1", [token]);
    }

    const uRes = await client.query(
      `INSERT INTO users (nome, cpf, email, telefone, whatsapp, password, role, status, endereco)
       VALUES ($1,$2,$3,$4,$5,$6,'LIDER',$7,$8) RETURNING id`,
      [nome, cpf, email, telefone ?? "", whatsapp ?? "", hash, status ?? "Ativo", endereco ?? ""]
    );
    const userId = uRes.rows[0].id;

    const lRes = await client.query(
      `INSERT INTO lideres (user_id, regiao, coordenador_id, meta_apoiadores, meta_votos, invite_token)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, created_at`,
      [userId, regiao, coordenadorId ?? null, metaApoiadores ?? 100, metaVotos ?? 80, token]
    );
    await client.query("COMMIT");

    return Response.json({
      id: lRes.rows[0].id,
      nome, cpf, email, telefone, whatsapp, endereco,
      status: status ?? "Ativo",
      regiao, coordenadorId,
      metaApoiadores: metaApoiadores ?? 100,
      metaVotos: metaVotos ?? 80,
      inviteToken: token,
      createdAt: lRes.rows[0].created_at,
    }, { status: 201 });
  } catch (e: unknown) {
    await client.query("ROLLBACK");
    const msg = e instanceof Error ? e.message : "Erro interno";
    if (msg.includes("unique")) return Response.json({ error: "CPF ou email já cadastrado" }, { status: 409 });
    return Response.json({ error: msg }, { status: 500 });
  } finally {
    client.release();
  }
}
