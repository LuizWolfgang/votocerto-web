import { NextRequest } from "next/server";
import { initDb } from "@/lib/db/init";
import pool from "@/lib/db/pool";
import { requireAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  await initDb();
  const auth = requireAuth(req);
  if (auth instanceof Response) return auth;

  const url = new URL(req.url);
  const liderId = url.searchParams.get("liderId");
  const status = url.searchParams.get("status");

  let query = `
    SELECT a.*, l.invite_token,
           u.nome AS lider_nome, l.regiao AS lider_regiao
    FROM apoiadores a
    LEFT JOIN lideres l ON l.id = a.lider_id
    LEFT JOIN users u ON u.id = l.user_id
    WHERE 1=1
  `;
  const vals: unknown[] = [];
  let idx = 1;
  if (liderId) { query += ` AND a.lider_id = $${idx++}`; vals.push(liderId); }
  if (status) { query += ` AND a.status = $${idx++}`; vals.push(status); }
  query += " ORDER BY a.created_at DESC";

  const { rows } = await pool.query(query, vals);

  const apoiadorIds = rows.map((r) => r.id);
  let historicos: Record<string, Array<{ id: string; date: string; description: string }>> = {};
  if (apoiadorIds.length > 0) {
    const hRes = await pool.query(
      `SELECT id, apoiador_id, descricao, created_at FROM apoiador_historico
       WHERE apoiador_id = ANY($1) ORDER BY created_at ASC`,
      [apoiadorIds]
    );
    for (const h of hRes.rows) {
      if (!historicos[h.apoiador_id]) historicos[h.apoiador_id] = [];
      historicos[h.apoiador_id].push({ id: h.id, date: h.created_at, description: h.descricao });
    }
  }

  return Response.json(rows.map((r) => ({
    id: r.id,
    nome: r.nome,
    cpf: r.cpf,
    telefone: r.telefone,
    whatsapp: r.whatsapp,
    email: r.email,
    dataNascimento: r.data_nascimento,
    endereco: r.endereco,
    cep: r.cep,
    regiao: r.regiao,
    bairro: r.bairro,
    zonaEleitoral: r.zona_eleitoral,
    secao: r.secao,
    observacoes: r.observacoes,
    votouAntes: r.votou_antes,
    pretendVotar: r.pretend_votar,
    grauApoio: r.grau_apoio,
    possuiFamiliares: r.possui_familiares,
    estimativaVotos: r.estimativa_votos,
    interesseVoluntario: r.interesse_voluntario,
    aceitaWhatsapp: r.aceita_whatsapp,
    ultimoContato: r.ultimo_contato,
    liderId: r.lider_id,
    liderNome: r.lider_nome,
    status: r.status,
    inviteOrigin: r.invite_origin,
    history: historicos[r.id] ?? [],
    createdAt: r.created_at,
  })));
}

export async function POST(req: NextRequest) {
  await initDb();
  const body = await req.json();

  const {
    nome, cpf, telefone, whatsapp, email, dataNascimento, endereco, cep,
    regiao, bairro, zonaEleitoral, secao, observacoes,
    votouAntes, pretendVotar, grauApoio, possuiFamiliares, estimativaVotos,
    interesseVoluntario, aceitaWhatsapp, ultimoContato,
    liderId, status, inviteOrigin,
  } = body;

  if (!nome) return Response.json({ error: "Nome é obrigatório" }, { status: 400 });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const apRes = await client.query(
      `INSERT INTO apoiadores (nome, cpf, telefone, whatsapp, email, data_nascimento, endereco, cep,
        regiao, bairro, zona_eleitoral, secao, observacoes, votou_antes, pretend_votar, grau_apoio,
        possui_familiares, estimativa_votos, interesse_voluntario, aceita_whatsapp, ultimo_contato,
        lider_id, status, invite_origin)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)
       RETURNING id, created_at`,
      [nome, cpf ?? null, telefone ?? null, whatsapp ?? null, email ?? null,
       dataNascimento ?? null, endereco ?? null, cep ?? null,
       regiao ?? null, bairro ?? null, zonaEleitoral ?? null, secao ?? null, observacoes ?? null,
       votouAntes ?? null, pretendVotar ?? null, grauApoio ?? 3,
       possuiFamiliares ?? null, estimativaVotos ?? 0, interesseVoluntario ?? false,
       aceitaWhatsapp ?? false, ultimoContato ?? null,
       liderId ?? null, status ?? "Novo Cadastro", inviteOrigin ?? null]
    );
    const apoiadorId = apRes.rows[0].id;
    await client.query(
      `INSERT INTO apoiador_historico (apoiador_id, descricao) VALUES ($1, $2)`,
      [apoiadorId, "Cadastro realizado via convite"]
    );
    await client.query("COMMIT");
    return Response.json({ id: apoiadorId, createdAt: apRes.rows[0].created_at }, { status: 201 });
  } catch (e: unknown) {
    await client.query("ROLLBACK");
    return Response.json({ error: e instanceof Error ? e.message : "Erro interno" }, { status: 500 });
  } finally {
    client.release();
  }
}
