"use client";

import { useRef, useState } from "react";
import { createUser } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  FeedbackModal,
  variantFromMessage,
} from "@/components/feedback-modal";
import { cargoLabels, roleLabels } from "@/lib/labels";
import { mascaraCpf } from "@/lib/utils";

const selectClass =
  "flex h-10 w-full cursor-pointer rounded-md border border-[var(--border)] bg-white px-3 text-sm";

export function UsuarioNovaForm({
  clinicas,
}: {
  clinicas: { id: string; name: string; city: string; state: string }[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [cpf, setCpf] = useState("");
  const [clinicId, setClinicId] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [erro, setErro] = useState("");

  async function cadastrar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const result = await createUser(formData);
    if (!result.ok) {
      setErro(result.error);
      return;
    }
    formRef.current?.reset();
    setCpf("");
    setClinicId("");
    setSucesso("Usuário cadastrado.");
  }

  return (
    <>
      <form
        ref={formRef}
        onSubmit={cadastrar}
        className="grid gap-3 md:grid-cols-3"
      >
        <div className="space-y-2">
          <Label htmlFor="name">Nome</Label>
          <Input id="name" name="name" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input id="email" name="email" type="email" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cpf">CPF</Label>
          <Input
            id="cpf"
            name="cpf"
            inputMode="numeric"
            autoComplete="off"
            placeholder="000.000.000-00"
            value={cpf}
            onChange={(e) => setCpf(mascaraCpf(e.target.value))}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Senha</Label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={5}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="role">Perfil</Label>
          <select
            id="role"
            name="role"
            className={selectClass}
            defaultValue="PADRAO"
          >
            {Object.entries(roleLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="cargo">Cargo</Label>
          <select
            id="cargo"
            name="cargo"
            className={selectClass}
            defaultValue="SAC"
          >
            <option value="">Sem cargo</option>
            {Object.entries(cargoLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="clinicId">Clínica (opcional)</Label>
          <SearchableSelect
            id="clinicId"
            name="clinicId"
            value={clinicId}
            placeholder="Selecione ou pesquise a clínica"
            options={[
              { value: "", label: "Rede / sem unidade" },
              ...clinicas.map((c) => ({
                value: c.id,
                label: `${c.name} — ${c.city}/${c.state}`,
              })),
            ]}
            onChange={setClinicId}
          />
        </div>
        <div className="flex items-end">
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
