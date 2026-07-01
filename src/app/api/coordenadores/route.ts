import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { initDb } from "@/lib/db/init";
import pool from "@/lib/db/pool";
import { requireAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  await initDb();
  const auth = requireAuth(req);
  if (auth instanceof Response) return auth;

  const { rows } = await pool.query(`
    SELECT c.id, u.nome, u.cpf, u.email, u.telefone, u.whatsapp, u.endereco, u.status,
           c.regioes, c.created_at,
           (SELECT COUNT(*) FROM lideres l WHERE l.coordenador_id = c.id) AS total_lideres
    FROM coordenadores c
    JOIN users u ON u.id = c.user_id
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
    regioes: r.regioes,
    totalLideres: parseInt(r.total_lideres),
    createdAt: r.created_at,
  })));
}

export async function POST(req: NextRequest) {
  await initDb();
  const auth = requireAuth(req, ["ADMIN", "COORDENADOR"]);
  if (auth instanceof Response) return auth;

  const body = await req.json();
  const { nome, cpf, email, telefone, whatsapp, endereco, status, regioes } = body;

  if (!nome || !cpf || !email) {
    return Response.json({ error: "Nome, CPF e email são obrigatórios" }, { status: 400 });
  }

  const hash = await bcrypt.hash("coord123", 10);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const uRes = await client.query(
      `INSERT INTO users (nome, cpf, email, telefone, whatsapp, password, role, status, endereco)
       VALUES ($1,$2,$3,$4,$5,$6,'COORDENADOR',$7,$8) RETURNING id`,
      [nome, cpf, email, telefone ?? "", whatsapp ?? "", hash, status ?? "Ativo", endereco ?? ""]
    );
    const userId = uRes.rows[0].id;
    const cRes = await client.query(
      `INSERT INTO coordenadores (user_id, regioes) VALUES ($1,$2) RETURNING id, created_at`,
      [userId, regioes ?? []]
    );
    await client.query("COMMIT");
    return Response.json({
      id: cRes.rows[0].id,
      nome, cpf, email, telefone, whatsapp, endereco,
      status: status ?? "Ativo",
      regioes: regioes ?? [],
      createdAt: cRes.rows[0].created_at,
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
