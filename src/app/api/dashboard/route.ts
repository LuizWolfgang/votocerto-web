import { NextRequest } from "next/server";
import { initDb } from "@/lib/db/init";
import pool from "@/lib/db/pool";
import { requireAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  await initDb();
  const auth = requireAuth(req);
  if (auth instanceof Response) return auth;

  const [apoiadores, lideres, coordenadores] = await Promise.all([
    pool.query(`
      SELECT status, COUNT(*) as count, COALESCE(SUM(estimativa_votos),0) as votos
      FROM apoiadores GROUP BY status
    `),
    pool.query(`SELECT COUNT(*) as count FROM lideres l JOIN users u ON u.id = l.user_id WHERE u.status = 'Ativo'`),
    pool.query(`SELECT COUNT(*) as count FROM coordenadores c JOIN users u ON u.id = c.user_id WHERE u.status = 'Ativo'`),
  ]);

  const byStatus: Record<string, number> = {};
  let totalVotos = 0;
  let totalApoiadores = 0;
  for (const row of apoiadores.rows) {
    byStatus[row.status] = parseInt(row.count);
    totalVotos += parseInt(row.votos);
    totalApoiadores += parseInt(row.count);
  }

  return Response.json({
    totalApoiadores,
    totalLideres: parseInt(lideres.rows[0].count),
    totalCoordenadores: parseInt(coordenadores.rows[0].count),
    totalVotosEstimados: totalVotos,
    apoiadoresPorStatus: byStatus,
  });
}
