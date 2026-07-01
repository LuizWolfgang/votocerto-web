import jwt from "jsonwebtoken";
import { NextRequest } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET ?? "votocerto-secret-key-2025";
const JWT_EXPIRES = "8h";

export type JwtPayload = {
  userId: string;
  email: string;
  role: string;
  nome: string;
};

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch {
    return null;
  }
}

export function getAuthUser(req: NextRequest): JwtPayload | null {
  const header = req.headers.get("Authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return null;
  return verifyToken(token);
}

export function requireAuth(req: NextRequest, allowedRoles?: string[]): JwtPayload | Response {
  const user = getAuthUser(req);
  if (!user) {
    return Response.json({ error: "Não autenticado" }, { status: 401 });
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return Response.json({ error: "Sem permissão" }, { status: 403 });
  }
  return user;
}
