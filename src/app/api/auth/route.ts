import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { initDb } from "@/lib/db/init";
import pool from "@/lib/db/pool";
import { signToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  await initDb();
  const { email, password } = await req.json();

  if (!email || !password) {
    return Response.json({ error: "Email e senha são obrigatórios" }, { status: 400 });
  }

  const { rows } = await pool.query(
    "SELECT id, nome, email, password, role, status FROM users WHERE email = $1",
    [email]
  );
  const user = rows[0];
  if (!user) return Response.json({ error: "Credenciais inválidas" }, { status: 401 });
  if (user.status === "Inativo") return Response.json({ error: "Usuário inativo" }, { status: 401 });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return Response.json({ error: "Credenciais inválidas" }, { status: 401 });

  const token = signToken({ userId: user.id, email: user.email, role: user.role, nome: user.nome });
  return Response.json({ token, user: { id: user.id, nome: user.nome, email: user.email, role: user.role } });
}
