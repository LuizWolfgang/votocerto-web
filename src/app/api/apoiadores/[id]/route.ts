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
  const {
    nome, cpf, telefone, whatsapp, email, dataNascimento, endereco, cep,
    regiao, bairro, zonaEleitoral, secao, observacoes,
    votouAntes, pretendVotar, grauApoio, possuiFamiliares, estimativaVotos,
    interesseVoluntario, aceitaWhatsapp, ultimoContato,
    liderId, status, historyNote,
  } = body;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const existing = await client.query("SELECT status FROM apoiadores WHERE id = $1", [id]);
    if (!existing.rows.length) return Response.json({ error: "Não encontrado" }, { status: 404 });

    const oldStatus = existing.rows[0].status;
    await client.query(
      `UPDATE apoiadores SET nome=$1, cpf=$2, telefone=$3, whatsapp=$4, email=$5,
        data_nascimento=$6, endereco=$7, cep=$8, regiao=$9, bairro=$10,
        zona_eleitoral=$11, secao=$12, observacoes=$13, votou_antes=$14, pretend_votar=$15,
        grau_apoio=$16, possui_familiares=$17, estimativa_votos=$18, interesse_voluntario=$19,
        aceita_whatsapp=$20, ultimo_contato=$21, lider_id=$22, status=$23
       WHERE id=$24`,
      [nome, cpf ?? null, telefone ?? null, whatsapp ?? null, email ?? null,
       dataNascimento ?? null, endereco ?? null, cep ?? null,
       regiao ?? null, bairro ?? null, zonaEleitoral ?? null, secao ?? null, observacoes ?? null,
       votouAntes ?? null, pretendVotar ?? null, grauApoio ?? 3,
       possuiFamiliares ?? null, estimativaVotos ?? 0, interesseVoluntario ?? false,
       aceitaWhatsapp ?? false, ultimoContato ?? null,
       liderId ?? null, status ?? "Novo Cadastro", id]
    );

    if (historyNote) {
      await client.query(
        `INSERT INTO apoiador_historico (apoiador_id, descricao) VALUES ($1,$2)`,
        [id, historyNote]
      );
    } else if (status && status !== oldStatus) {
      await client.query(
        `INSERT INTO apoiador_historico (apoiador_id, descricao) VALUES ($1,$2)`,
        [id, `Status alterado: ${oldStatus} → ${status}`]
      );
    }

    await client.query("COMMIT");
    return Response.json({ success: true });
  } catch (e: unknown) {
    await client.query("ROLLBACK");
    return Response.json({ error: e instanceof Error ? e.message : "Erro interno" }, { status: 500 });
  } finally {
    client.release();
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await initDb();
  const auth = requireAuth(req);
  if (auth instanceof Response) return auth;

  const { id } = await params;
  await pool.query("DELETE FROM apoiadores WHERE id = $1", [id]);
  return Response.json({ success: true });
}
