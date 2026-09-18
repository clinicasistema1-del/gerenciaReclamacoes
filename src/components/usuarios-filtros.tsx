"use client";

import { Button } from "@/components/ui/button";

export function UsuariosFiltros({ q }: { q?: string }) {
  return (
    <form className="flex flex-wrap gap-3">
      <input
        name="q"
        placeholder="Nome, e-mail, CPF ou clínica"
        defaultValue={q}
        className="h-10 min-w-[220px] flex-1 rounded-md border border-[var(--border)] px-3 text-sm"
      />
      <Button type="submit" variant="secondary">
        Filtrar
      </Button>
    </form>
  );
}
