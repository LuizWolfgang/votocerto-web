import pool from "./pool";
import bcrypt from "bcryptjs";

const DF_REGIOES = [
  "Plano Piloto", "Gama", "Taguatinga", "Brazlândia", "Sobradinho",
  "Planaltina", "Paranoá", "Núcleo Bandeirante", "Ceilândia", "Guará",
  "Cruzeiro", "Samambaia", "Santa Maria", "São Sebastião", "Recanto das Emas",
  "Lago Sul", "Riacho Fundo", "Lago Norte", "Candangolândia", "Águas Claras",
  "Riacho Fundo II", "Sudoeste/Octogonal", "Varjão", "Park Way",
  "SCIA/Estrutural", "Sobradinho II", "Jardim Botânico", "Itapoã", "SIA",
  "Vicente Pires", "Fercal", "Sol Nascente/Pôr do Sol", "Arniqueira",
  "Ceilândia Norte", "Ceilândia Sul", "Taguatinga Norte", "Taguatinga Sul",
  "Samambaia Norte", "Samambaia Sul",
];

export async function seedDatabase() {
  const client = await pool.connect();
  try {
    // Check if already seeded
    const { rows } = await client.query("SELECT COUNT(*) FROM users");
    if (parseInt(rows[0].count) > 0) return;

    const hash = await bcrypt.hash("admin123", 10);

    // Admin user
    const adminRes = await client.query(
      `INSERT INTO users (nome, cpf, email, telefone, whatsapp, password, role, status, endereco)
       VALUES ($1,$2,$3,$4,$5,$6,'ADMIN','Ativo',$7) RETURNING id`,
      ["Administrador Voto Certo", "000.000.000-00", "admin@votocerto.df", "(61) 99000-0000", "(61) 99000-0000", hash, "SGAN 916 Módulo B"]
    );
    const adminId = adminRes.rows[0].id;
    void adminId;

    // Coordinator 1
    const coord1Hash = await bcrypt.hash("coord123", 10);
    const c1UserRes = await client.query(
      `INSERT INTO users (nome, cpf, email, telefone, whatsapp, password, role, status, endereco)
       VALUES ($1,$2,$3,$4,$5,$6,'COORDENADOR','Ativo',$7) RETURNING id`,
      ["Maria Clara Andrade", "123.456.789-00", "maria@votocerto.df", "(61) 98111-2233", "(61) 98111-2233", coord1Hash, "SQN 308 Bloco A Apt 201, Asa Norte"]
    );
    const c1UserId = c1UserRes.rows[0].id;
    const c1Res = await client.query(
      `INSERT INTO coordenadores (user_id, regioes) VALUES ($1, $2) RETURNING id`,
      [c1UserId, ["Ceilândia", "Sol Nascente/Pôr do Sol", "Brazlândia"]]
    );
    const c1Id = c1Res.rows[0].id;

    // Coordinator 2
    const coord2Hash = await bcrypt.hash("coord123", 10);
    const c2UserRes = await client.query(
      `INSERT INTO users (nome, cpf, email, telefone, whatsapp, password, role, status, endereco)
       VALUES ($1,$2,$3,$4,$5,$6,'COORDENADOR','Ativo',$7) RETURNING id`,
      ["Fernando Batista Luz", "987.654.321-00", "fernando@votocerto.df", "(61) 99222-4455", "(61) 99222-4455", coord2Hash, "QS 7 Rua 600 Lote 3, Taguatinga"]
    );
    const c2UserId = c2UserRes.rows[0].id;
    const c2Res = await client.query(
      `INSERT INTO coordenadores (user_id, regioes) VALUES ($1, $2) RETURNING id`,
      [c2UserId, ["Taguatinga", "Samambaia", "Águas Claras"]]
    );
    const c2Id = c2Res.rows[0].id;

    // Leader 1
    const l1Hash = await bcrypt.hash("lider123", 10);
    const l1UserRes = await client.query(
      `INSERT INTO users (nome, cpf, email, telefone, whatsapp, password, role, status, endereco)
       VALUES ($1,$2,$3,$4,$5,$6,'LIDER','Ativo',$7) RETURNING id`,
      ["Carlos Eduardo Sousa", "111.222.333-44", "carlos@gmail.com", "(61) 98421-3765", "(61) 98421-3765", l1Hash, "QNN 27 Conjunto B Casa 12, Ceilândia Norte"]
    );
    const l1UserId = l1UserRes.rows[0].id;
    const l1Res = await client.query(
      `INSERT INTO lideres (user_id, regiao, coordenador_id, meta_apoiadores, meta_votos, invite_token)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [l1UserId, "Ceilândia Norte", c1Id, 200, 150, "CARL1234"]
    );
    const l1Id = l1Res.rows[0].id;

    // Leader 2
    const l2Hash = await bcrypt.hash("lider123", 10);
    const l2UserRes = await client.query(
      `INSERT INTO users (nome, cpf, email, telefone, whatsapp, password, role, status, endereco)
       VALUES ($1,$2,$3,$4,$5,$6,'LIDER','Ativo',$7) RETURNING id`,
      ["Marcos Vinícius Almeida", "555.666.777-88", "marcos@gmail.com", "(61) 99134-8022", "(61) 99134-8022", l2Hash, "QNM 24 Conjunto 4 Casa 7, Taguatinga Norte"]
    );
    const l2UserId = l2UserRes.rows[0].id;
    const l2Res = await client.query(
      `INSERT INTO lideres (user_id, regiao, coordenador_id, meta_apoiadores, meta_votos, invite_token)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [l2UserId, "Taguatinga Norte", c2Id, 300, 250, "MARC5678"]
    );
    const l2Id = l2Res.rows[0].id;

    // Leader 3
    const l3Hash = await bcrypt.hash("lider123", 10);
    const l3UserRes = await client.query(
      `INSERT INTO users (nome, cpf, email, telefone, whatsapp, password, role, status, endereco)
       VALUES ($1,$2,$3,$4,$5,$6,'LIDER','Ativo',$7) RETURNING id`,
      ["Juliana Freitas Moraes", "999.888.777-66", "juliana@gmail.com", "(61) 97650-1198", "(61) 97650-1198", l3Hash, "QR 305 Conjunto 7 Casa 2, Samambaia Sul"]
    );
    const l3UserId = l3UserRes.rows[0].id;
    const l3Res = await client.query(
      `INSERT INTO lideres (user_id, regiao, coordenador_id, meta_apoiadores, meta_votos, invite_token)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [l3UserId, "Samambaia Sul", c2Id, 150, 120, "JULI9012"]
    );
    const l3Id = l3Res.rows[0].id;

    // Supporter 1
    const ap1Res = await client.query(
      `INSERT INTO apoiadores (nome, cpf, telefone, whatsapp, email, data_nascimento, endereco, cep, regiao, bairro,
        zona_eleitoral, secao, observacoes, votou_antes, pretend_votar, grau_apoio, possui_familiares,
        estimativa_votos, interesse_voluntario, aceita_whatsapp, ultimo_contato, lider_id, status, invite_origin)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)
       RETURNING id`,
      ["Pedro Oliveira Duarte","111.111.111-11","(61) 98725-6614","(61) 98725-6614","pedro@gmail.com",
       "1985-03-15","QNN 27 Conjunto C Casa 5","72240-303","Ceilândia Norte","Ceilândia Norte",
       "48","0025","Muito engajado, quer ajudar em eventos.",
       true,true,5,true,8,true,true,"2025-06-15",l1Id,"Confirmou Apoio","CARL1234"]
    );
    await client.query(
      `INSERT INTO apoiador_historico (apoiador_id, descricao, created_at) VALUES
       ($1,'Cadastro realizado via convite','2025-02-10T08:00:00Z'),
       ($1,'Recebeu mensagem de boas-vindas','2025-02-12T10:30:00Z'),
       ($1,'Confirmou apoio em reunião','2025-03-01T14:00:00Z')`,
      [ap1Res.rows[0].id]
    );

    // Supporter 2
    const ap2Res = await client.query(
      `INSERT INTO apoiadores (nome, cpf, telefone, whatsapp, email, data_nascimento, endereco, cep, regiao, bairro,
        zona_eleitoral, secao, observacoes, votou_antes, pretend_votar, grau_apoio, possui_familiares,
        estimativa_votos, interesse_voluntario, aceita_whatsapp, ultimo_contato, lider_id, status, invite_origin)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)
       RETURNING id`,
      ["Ana Paula Ribeiro Costa","222.222.222-22","(61) 99261-0048","(61) 99261-0048","ana.paula@gmail.com",
       "1990-07-22","QNM 24 Conjunto 2 Casa 11","72120-242","Taguatinga Norte","Taguatinga Norte",
       "35","0043","",
       false,true,4,true,5,false,true,"2025-06-20",l2Id,"Interessado","MARC5678"]
    );
    await client.query(
      `INSERT INTO apoiador_historico (apoiador_id, descricao, created_at) VALUES
       ($1,'Cadastro realizado via convite','2025-02-15T09:00:00Z'),
       ($1,'Demonstrou interesse em voluntariar','2025-02-18T11:00:00Z')`,
      [ap2Res.rows[0].id]
    );

    // Supporter 3
    const ap3Res = await client.query(
      `INSERT INTO apoiadores (nome, cpf, telefone, whatsapp, email, data_nascimento, endereco, cep, regiao, bairro,
        zona_eleitoral, secao, observacoes, votou_antes, pretend_votar, grau_apoio, possui_familiares,
        estimativa_votos, interesse_voluntario, aceita_whatsapp, ultimo_contato, lider_id, status, invite_origin)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)
       RETURNING id`,
      ["Roberto Nunes Batista","333.333.333-33","(61) 97843-2157","(61) 97843-2157","roberto.nb@gmail.com",
       "1978-11-05","QR 305 Conjunto 3 Casa 8","72310-305","Samambaia Sul","Samambaia Sul",
       "52","0017","Conhece muita gente na região.",
       true,true,5,true,15,true,true,"2025-06-25",l3Id,"Multiplicador","JULI9012"]
    );
    await client.query(
      `INSERT INTO apoiador_historico (apoiador_id, descricao, created_at) VALUES
       ($1,'Cadastro realizado via convite','2025-02-20T10:00:00Z'),
       ($1,'Indicou 5 novos apoiadores','2025-03-05T15:00:00Z')`,
      [ap3Res.rows[0].id]
    );

    console.log("Database seeded successfully");
    void DF_REGIOES;
  } finally {
    client.release();
  }
}
