import { hashPassword } from "better-auth/crypto";
import { Cargo, PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const clinicas = await Promise.all([
    prisma.clinic.upsert({
      where: { id: "clinic-catalao" },
      update: {},
      create: {
        id: "clinic-catalao",
        name: "Grupo Sorria Catalão",
        city: "Catalão",
        state: "GO",
      },
    }),
    prisma.clinic.upsert({
      where: { id: "clinic-goiania" },
      update: {},
      create: {
        id: "clinic-goiania",
        name: "Grupo Sorria Goiânia",
        city: "Goiânia",
        state: "GO",
      },
    }),
  ]);

  async function ensureUser(data: {
    id: string;
    name: string;
    email: string;
    role: Role;
    cargo?: Cargo;
    clinicIds?: string[];
    password: string;
  }) {
    const user = await prisma.user.upsert({
      where: { email: data.email },
      update: {
        name: data.name,
        role: data.role,
        cargo: data.cargo ?? null,
        active: true,
        senhaAcesso: data.password,
      },
      create: {
        id: data.id,
        name: data.name,
        email: data.email,
        role: data.role,
        cargo: data.cargo,
        senhaAcesso: data.password,
        emailVerified: true,
      },
    });

    await prisma.userClinic.deleteMany({ where: { userId: user.id } });
    if (data.clinicIds?.length) {
      await prisma.userClinic.createMany({
        data: data.clinicIds.map((clinicId) => ({
          userId: user.id,
          clinicId,
        })),
      });
    }

    const passwordHash = await hashPassword(data.password);
    const existing = await prisma.account.findFirst({
      where: { userId: user.id, providerId: "credential" },
    });

    if (existing) {
      await prisma.account.update({
        where: { id: existing.id },
        data: { password: passwordHash },
      });
    } else {
      await prisma.account.create({
        data: {
          userId: user.id,
          accountId: user.id,
          providerId: "credential",
          password: passwordHash,
        },
      });
    }

    return user;
  }

  const admin = await ensureUser({
    id: "user-admin",
    name: "Administrador GRC",
    email: "admin@gmail.com",
    role: Role.ADMIN,
    password: "admin",
  });

  const sac = await ensureUser({
    id: "user-sac",
    name: "Ana SAC",
    email: "sac@gruposorria.com.br",
    role: Role.PADRAO,
    cargo: Cargo.SAC,
    password: "sac123",
  });

  const coord = await ensureUser({
    id: "user-coord",
    name: "Carlos Coordenação",
    email: "coordenacao@gruposorria.com.br",
    role: Role.PADRAO,
    cargo: Cargo.COORDENADOR,
    clinicIds: [clinicas[0].id],
    password: "coord123",
  });

  const etapas = [
    {
      id: "etapa-1",
      nome: "Abertura SAC",
      ordem: 1,
      prazoDias: 1,
      clinicId: "clinic-goiania",
      usuarioId: sac.id,
    },
    {
      id: "etapa-2",
      nome: "Coordenação",
      ordem: 2,
      prazoDias: 2,
      clinicId: "clinic-goiania",
      usuarioId: coord.id,
    },
    {
      id: "etapa-3",
      nome: "Gerência da unidade",
      ordem: 3,
      prazoDias: 2,
      clinicId: "clinic-goiania",
      usuarioId: admin.id,
    },
    {
      id: "etapa-4",
      nome: "Diretoria",
      ordem: 4,
      prazoDias: 3,
      clinicId: "clinic-goiania",
      usuarioId: admin.id,
    },
    {
      id: "etapa-5",
      nome: "Parecer administração",
      ordem: 5,
      prazoDias: 2,
      clinicId: "clinic-goiania",
      usuarioId: admin.id,
    },
  ];

  for (const etapa of etapas) {
    await prisma.esteiraEtapa.upsert({
      where: { id: etapa.id },
      update: etapa,
      create: etapa,
    });
  }

  const motivos = [
    { id: "ATENDIMENTO", descricao: "Atendimento" },
    { id: "COBRANCA", descricao: "Cobrança" },
    { id: "QUALIDADE_TRATAMENTO", descricao: "Qualidade do tratamento" },
    { id: "AGENDAMENTO", descricao: "Agendamento" },
    { id: "FINANCEIRO", descricao: "Financeiro" },
    { id: "OUTRO", descricao: "Outro" },
  ];

  for (const motivo of motivos) {
    await prisma.motivo.upsert({
      where: { id: motivo.id },
      update: { descricao: motivo.descricao },
      create: motivo,
    });
  }

  const servicos = [
    { id: "IMPLANTE", descricao: "Implante" },
    { id: "RESTAURACAO", descricao: "Restauração" },
    { id: "PROTESE", descricao: "Prótese" },
  ];

  for (const servico of servicos) {
    await prisma.servico.upsert({
      where: { id: servico.id },
      update: { descricao: servico.descricao },
      create: servico,
    });
  }

  const existing = await prisma.reclamacao.findUnique({
    where: { protocolo: "GRC-2026-000001" },
  });

  if (!existing) {
    await prisma.reclamacao.create({
      data: {
        protocolo: "GRC-2026-000001",
        pacienteNome: "Maria Silva",
        pacienteContato: "(64) 99999-0000",
        clinicId: "clinic-goiania",
        canal: "WHATSAPP",
        motivoId: "QUALIDADE_TRATAMENTO",
        servicoId: "IMPLANTE",
        prioridade: "ALTA",
        descricao:
          "Paciente reclama no WhatsApp sobre um procedimento realizado na unidade de Goiânia.",
        status: "EM_ANDAMENTO",
        etapaId: "etapa-1",
        responsavelId: admin.id,
        criadoPorId: admin.id,
        prazoEm: new Date(Date.now() + 12 * 60 * 60 * 1000),
        historicos: {
          create: {
            usuarioId: admin.id,
            acao: "ABERTURA",
            detalhe: "Protocolo de exemplo criado no seed",
          },
        },
      },
    });
  }

  console.log("Seed concluído.");
  console.log("Login: admin@gmail.com / admin");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
