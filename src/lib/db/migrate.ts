import pool from "./pool";

export async function runMigrations() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        nome        TEXT NOT NULL,
        cpf         TEXT UNIQUE NOT NULL,
        email       TEXT UNIQUE NOT NULL,
        telefone    TEXT,
        whatsapp    TEXT,
        password    TEXT NOT NULL,
        role        TEXT NOT NULL DEFAULT 'COORDENADOR',
        status      TEXT NOT NULL DEFAULT 'Ativo',
        endereco    TEXT,
        created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS coordenadores (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
        regioes     TEXT[] NOT NULL DEFAULT '{}',
        created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS lideres (
        id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id           UUID REFERENCES users(id) ON DELETE CASCADE,
        regiao            TEXT NOT NULL,
        coordenador_id    UUID REFERENCES coordenadores(id) ON DELETE SET NULL,
        meta_apoiadores   INT NOT NULL DEFAULT 100,
        meta_votos        INT NOT NULL DEFAULT 80,
        invite_token      TEXT UNIQUE NOT NULL,
        created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS apoiadores (
        id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        nome                  TEXT NOT NULL,
        cpf                   TEXT,
        telefone              TEXT,
        whatsapp              TEXT,
        email                 TEXT,
        data_nascimento       DATE,
        endereco              TEXT,
        cep                   TEXT,
        regiao                TEXT,
        bairro                TEXT,
        zona_eleitoral        TEXT,
        secao                 TEXT,
        observacoes           TEXT,
        votou_antes           BOOLEAN,
        pretend_votar         BOOLEAN,
        grau_apoio            INT NOT NULL DEFAULT 3,
        possui_familiares     BOOLEAN,
        estimativa_votos      INT NOT NULL DEFAULT 0,
        interesse_voluntario  BOOLEAN NOT NULL DEFAULT FALSE,
        aceita_whatsapp       BOOLEAN NOT NULL DEFAULT FALSE,
        ultimo_contato        DATE,
        lider_id              UUID REFERENCES lideres(id) ON DELETE SET NULL,
        status                TEXT NOT NULL DEFAULT 'Novo Cadastro',
        invite_origin         TEXT,
        created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS apoiador_historico (
        id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        apoiador_id     UUID REFERENCES apoiadores(id) ON DELETE CASCADE,
        descricao       TEXT NOT NULL,
        created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
        token       TEXT UNIQUE NOT NULL,
        expires_at  TIMESTAMPTZ NOT NULL,
        created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
  } finally {
    client.release();
  }
}
