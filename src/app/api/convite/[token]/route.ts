import { NextRequest } from "next/server";
import { initDb } from "@/lib/db/init";
import pool from "@/lib/db/pool";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  await initDb();
  const { token } = await params;

  const { rows } = await pool.query(
    `SELECT l.id, u.nome, l.regiao, l.invite_token
     FROM lideres l
     JOIN users u ON u.id = l.user_id
     WHERE l.invite_token = $1 AND u.status = 'Ativo'`,
    [token.toUpperCase()]
  );

  if (!rows.length) return Response.json({ error: "Link inválido ou expirado" }, { status: 404 });
  const l = rows[0];
  return Response.json({ id: l.id, nome: l.nome, regiao: l.regiao, inviteToken: l.invite_token });
}
