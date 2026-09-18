import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Paginacao } from "@/components/paginacao";
import { UsuarioNovaForm } from "@/components/usuario-nova-form";
import { UsuariosFiltros } from "@/components/usuarios-filtros";
import { UsuariosLista } from "@/components/usuarios-lista";
import { parsePage, paginationMeta } from "@/lib/pagination";
import { somenteDigitos } from "@/lib/utils";

export default async function UsuariosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const session = await requireAdmin();
  const params = await searchParams;
  const termo = params.q?.trim() || "";
  const cpfBusca = somenteDigitos(termo);
  const page = parsePage(params.page);

  const where = termo
    ? {
        OR: [
          { name: { contains: termo, mode: "insensitive" as const } },
          { email: { contains: termo, mode: "insensitive" as const } },
          ...(cpfBusca ? [{ cpf: { contains: cpfBusca } }] : []),
          {
            clinics: {
              some: {
                clinic: {
                  name: { contains: termo, mode: "insensitive" as const },
                },
              },
            },
          },
        ],
      }
    : {};

  const total = await prisma.user.count({ where });
  const meta = paginationMeta(total, page);

  const [usuarios, clinicas] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { name: "asc" },
      include: {
        clinics: {
          include: { clinic: { select: { name: true } } },
          orderBy: { clinic: { name: "asc" } },
        },
        _count: {
          select: {
            reclamacoesResponsavel: true,
            reclamacoesCriadas: true,
            tratamentos: true,
            historicos: true,
            etapasEsteira: true,
          },
        },
      },
      skip: meta.skip,
      take: meta.take,
    }),
    prisma.clinic.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, city: true, state: true },
    }),
  ]);

  const filterParams = { q: params.q };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-3xl font-semibold tracking-tight">
          Cadastro de usuários
        </h1>
        <p className="text-[var(--muted)]">
          Quem pode acessar o sistema e com qual papel
        </p>
      </div>

      <Card className="border-[var(--brand)] bg-[var(--surface-2)] shadow-none">
        <CardHeader>
          <CardTitle>Novo usuário</CardTitle>
          <p className="text-sm text-[var(--muted)]">
            Preencha os dados para cadastrar um acesso
          </p>
        </CardHeader>
        <CardContent>
          <UsuarioNovaForm clinicas={clinicas} />
        </CardContent>
      </Card>

      <div className="space-y-6 border-t border-[var(--border)] pt-6">
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Usuários cadastrados</CardTitle>
              <p className="text-sm text-[var(--muted)]">
                {meta.total === 0
                  ? "Nenhum usuário encontrado"
                  : `${meta.total} usuário${meta.total === 1 ? "" : "s"}`}
              </p>
            </CardHeader>
            <CardContent>
              <UsuariosFiltros q={params.q} />
            </CardContent>
          </Card>

          <UsuariosLista
            currentUserId={session.user.id}
            usuarios={usuarios.map((u) => ({
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role,
              cargo: u.cargo,
              clinicNames: u.clinics.map((c) => c.clinic.name),
              active: u.active,
              reclamacoes:
                u._count.reclamacoesResponsavel + u._count.reclamacoesCriadas,
              tratamentos: u._count.tratamentos,
              historicos: u._count.historicos,
              etapas: u._count.etapasEsteira,
            }))}
          />
        </div>

        <Paginacao
          basePath="/admin/usuarios"
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          pageSize={meta.pageSize}
          params={filterParams}
        />
      </div>
    </div>
  );
}
