import { NextRequest } from "next/server";
import { initDb } from "@/lib/db/init";
import pool from "@/lib/db/pool";
import { requireAuth } from "@/lib/auth";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await initDb();
  const auth = requireAuth(req);
  if (auth instanceof Response) return auth;

  const { id } = await params;
  const body = await req.json();
  const { nome, cpf, email, telefone, whatsapp, endereco, status, regiao, coordenadorId, metaApoiadores, metaVotos } = body;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const lRes = await client.query("SELECT user_id FROM lideres WHERE id = $1", [id]);
    if (!lRes.rows.length) return Response.json({ error: "Não encontrado" }, { status: 404 });
    const userId = lRes.rows[0].user_id;

    await client.query(
      `UPDATE users SET nome=$1, cpf=$2, email=$3, telefone=$4, whatsapp=$5, endereco=$6, status=$7
       WHERE id=$8`,
      [nome, cpf, email, telefone ?? "", whatsapp ?? "", endereco ?? "", status ?? "Ativo", userId]
    );
    await client.query(
      `UPDATE lideres SET regiao=$1, coordenador_id=$2, meta_apoiadores=$3, meta_votos=$4
       WHERE id=$5`,
      [regiao, coordenadorId ?? null, metaApoiadores ?? 100, metaVotos ?? 80, id]
    );
    await client.query("COMMIT");
    return Response.json({ success: true });
  } catch (e: unknown) {
    await client.query("ROLLBACK");
    const msg = e instanceof Error ? e.message : "Erro interno";
    if (msg.includes("unique")) return Response.json({ error: "CPF ou email já cadastrado" }, { status: 409 });
    return Response.json({ error: msg }, { status: 500 });
  } finally {
    client.release();
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await initDb();
  const auth = requireAuth(req, ["ADMIN", "COORDENADOR"]);
  if (auth instanceof Response) return auth;

  const { id } = await params;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const lRes = await client.query("SELECT user_id FROM lideres WHERE id = $1", [id]);
    if (!lRes.rows.length) return Response.json({ error: "Não encontrado" }, { status: 404 });
    await client.query("DELETE FROM lideres WHERE id = $1", [id]);
    await client.query("DELETE FROM users WHERE id = $1", [lRes.rows[0].user_id]);
    await client.query("COMMIT");
    return Response.json({ success: true });
  } catch (e: unknown) {
    await client.query("ROLLBACK");
    return Response.json({ error: e instanceof Error ? e.message : "Erro interno" }, { status: 500 });
  } finally {
    client.release();
  }
}
