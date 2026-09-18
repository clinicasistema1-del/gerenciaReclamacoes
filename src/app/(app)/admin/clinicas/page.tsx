import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClinicaNovaForm } from "@/components/clinica-nova-form";
import { ClinicasFiltros } from "@/components/clinicas-filtros";
import { ClinicasLista } from "@/components/clinicas-lista";
import { Paginacao } from "@/components/paginacao";
import { parsePage, paginationMeta } from "@/lib/pagination";

export default async function ClinicasPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const termo = params.q?.trim() || "";
  const page = parsePage(params.page);

  const where = {
    ...(params.status === "ativa"
      ? { active: true }
      : params.status === "inativa"
        ? { active: false }
        : {}),
    ...(termo
      ? {
          OR: [
            { name: { contains: termo, mode: "insensitive" as const } },
            { city: { contains: termo, mode: "insensitive" as const } },
            { state: { contains: termo, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const total = await prisma.clinic.count({ where });
  const meta = paginationMeta(total, page);

  const clinicas = await prisma.clinic.findMany({
    where,
    orderBy: { name: "asc" },
    include: {
      _count: { select: { users: true, reclamacoes: true } },
    },
    skip: meta.skip,
    take: meta.take,
  });

  const filterParams = { q: params.q, status: params.status };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-3xl font-semibold tracking-tight">
          Clínicas da franquia
        </h1>
        <p className="text-[var(--muted)]">Cadastro, edição e status das unidades</p>
      </div>

      <Card className="border-[var(--brand)] bg-[var(--surface-2)] shadow-none">
        <CardHeader>
          <CardTitle>Nova clínica</CardTitle>
          <p className="text-sm text-[var(--muted)]">
            Cadastre uma unidade da franquia
          </p>
        </CardHeader>
        <CardContent>
          <ClinicaNovaForm />
        </CardContent>
      </Card>

      <div className="space-y-6 border-t border-[var(--border)] pt-6">
        <Card>
          <CardHeader>
            <CardTitle>Clínicas cadastradas</CardTitle>
            <p className="text-sm text-[var(--muted)]">
              {meta.total === 0
                ? "Nenhuma clínica encontrada"
                : `${meta.total} clínica${meta.total === 1 ? "" : "s"}`}
            </p>
          </CardHeader>
          <CardContent>
            <ClinicasFiltros q={params.q} status={params.status} />
          </CardContent>
        </Card>

        <ClinicasLista
          clinicas={clinicas.map((c) => ({
            id: c.id,
            name: c.name,
            city: c.city,
            state: c.state,
            active: c.active,
            users: c._count.users,
            reclamacoes: c._count.reclamacoes,
          }))}
        />

        <Paginacao
          basePath="/admin/clinicas"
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
