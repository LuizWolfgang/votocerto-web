import { NextRequest } from "next/server";
import { initDb } from "@/lib/db/init";
import pool from "@/lib/db/pool";
import { requireAuth } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await initDb();
  const auth = requireAuth(req);
  if (auth instanceof Response) return auth;

  const { id } = await params;
  const { descricao } = await req.json();

  if (!descricao) return Response.json({ error: "Descrição obrigatória" }, { status: 400 });

  const res = await pool.query(
    `INSERT INTO apoiador_historico (apoiador_id, descricao) VALUES ($1,$2) RETURNING id, created_at`,
    [id, descricao]
  );
  return Response.json({ id: res.rows[0].id, date: res.rows[0].created_at, description: descricao }, { status: 201 });
}
