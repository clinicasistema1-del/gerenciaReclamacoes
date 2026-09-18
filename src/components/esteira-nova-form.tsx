"use client";

import { useRef, useState } from "react";
import { createEsteira } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  FeedbackModal,
  variantFromMessage,
} from "@/components/feedback-modal";

export function EsteiraNovaForm({
  clinicId,
  usuarios,
}: {
  clinicId: string;
  usuarios: { id: string; name: string }[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [sucesso, setSucesso] = useState("");
  const [erro, setErro] = useState("");
  const [usuarioId, setUsuarioId] = useState("");

  async function cadastrar(formData: FormData) {
    const result = await createEsteira(formData);
    if (!result.ok) {
      setErro(result.error);
      return;
    }
    formRef.current?.reset();
    setUsuarioId("");
    setSucesso("Etapa cadastrada.");
  }

  return (
    <>
      <form ref={formRef} action={cadastrar} className="grid gap-3 md:grid-cols-4">
        <input type="hidden" name="clinicId" value={clinicId} />
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="nome">Nome</Label>
          <Input id="nome" name="nome" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ordem">Ordem</Label>
          <Input id="ordem" name="ordem" type="number" min={1} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="prazoDias">Prazo (dias)</Label>
          <Input id="prazoDias" name="prazoDias" type="number" min={1} required />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="usuarioId">Usuário do alerta</Label>
          <SearchableSelect
            id="usuarioId"
            name="usuarioId"
            required
            value={usuarioId}
            placeholder="Selecione ou pesquise o usuário"
            options={usuarios.map((u) => ({
              value: u.id,
              label: u.name,
            }))}
            onChange={setUsuarioId}
          />
        </div>
        <label className="flex items-end gap-2 text-sm">
          <input type="checkbox" name="active" defaultChecked />
          Ativa
        </label>
        <div className="md:col-span-4">
          <Button type="submit">Cadastrar</Button>
        </div>
      </form>
      {erro && (
        <FeedbackModal
          variant={variantFromMessage(erro)}
          title={
            variantFromMessage(erro) === "warning"
              ? "Atenção"
              : "Não foi possível cadastrar"
          }
          message={erro}
          onClose={() => setErro("")}
        />
      )}
      {sucesso && (
        <FeedbackModal
          variant="success"
          title="Cadastro realizado"
          message={sucesso}
          onClose={() => setSucesso("")}
        />
      )}
    </>
  );
}
