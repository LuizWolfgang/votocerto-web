import { Pool } from "pg";

const pool = new Pool({
  host: process.env.DB_HOST ?? "localhost",
  port: parseInt(process.env.DB_PORT ?? "5432"),
  database: process.env.DB_NAME ?? "votocerto",
  user: process.env.DB_USER ?? "votocerto",
  password: process.env.DB_PASSWORD ?? "votocerto123",
});

export default pool;
