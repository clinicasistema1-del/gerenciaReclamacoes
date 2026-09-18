"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

type Opcao = { value: string; label: string };

export function SearchableMultiSelect({
  id,
  name,
  values,
  options,
  placeholder,
  disabled,
  emptyText = "Nenhum resultado",
  onChange,
}: {
  id: string;
  name: string;
  values: string[];
  options: Opcao[];
  placeholder: string;
  disabled?: boolean;
  emptyText?: string;
  onChange: (values: string[]) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selecionadas = useMemo(
    () => options.filter((o) => values.includes(o.value)),
    [options, values]
  );

  const filtradas = useMemo(() => {
    const termo = normalizar(busca.trim());
    if (!termo) return options;
    return options.filter(
      (o) =>
        normalizar(o.label).includes(termo) ||
        normalizar(o.value).includes(termo)
    );
  }, [options, busca]);

  useEffect(() => {
    function fechar(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) {
        setAberto(false);
        setBusca("");
      }
    }
    document.addEventListener("mousedown", fechar);
    return () => document.removeEventListener("mousedown", fechar);
  }, []);

  useEffect(() => {
    if (aberto) {
      inputRef.current?.focus();
    }
  }, [aberto]);

  function alternar(value: string) {
    if (values.includes(value)) {
      onChange(values.filter((v) => v !== value));
      return;
    }
    onChange([...values, value]);
  }

  return (
    <div ref={rootRef} className="relative space-y-2">
      {values.map((value) => (
        <input key={value} type="hidden" name={name} value={value} />
      ))}
      {selecionadas.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selecionadas.map((o) => (
            <span
              key={o.value}
              className="inline-flex items-center gap-1 rounded-md bg-[var(--surface-2)] px-2 py-1 text-xs text-[var(--ink)]"
            >
              {o.label}
              <button
                type="button"
                disabled={disabled}
                onClick={() => alternar(o.value)}
                className="cursor-pointer rounded p-0.5 hover:bg-[var(--border)] disabled:cursor-not-allowed"
                aria-label={`Remover ${o.label}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          setAberto((v) => !v);
          setBusca("");
        }}
        className="flex h-10 w-full cursor-pointer items-center justify-between rounded-md border border-[var(--border)] bg-white px-3 text-left text-sm text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className={selecionadas.length ? "" : "text-[var(--muted)]"}>
          {selecionadas.length
            ? `${selecionadas.length} clínica${selecionadas.length === 1 ? "" : "s"} selecionada${selecionadas.length === 1 ? "" : "s"}`
            : placeholder}
        </span>
        <ChevronDown className="h-4 w-4 text-[var(--muted)]" />
      </button>
      {aberto && !disabled && (
        <div className="absolute z-30 mt-1 w-full rounded-md border border-[var(--border)] bg-white shadow-lg">
          <div className="border-b border-[var(--border)] p-2">
            <input
              ref={inputRef}
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Pesquisar..."
              className="h-9 w-full rounded-md border border-[var(--border)] px-2 text-sm outline-none focus:ring-2 focus:ring-[var(--brand)]"
            />
          </div>
          <ul className="max-h-52 overflow-y-auto py-1">
            {filtradas.length === 0 ? (
              <li className="px-3 py-2 text-sm text-[var(--muted)]">{emptyText}</li>
            ) : (
              filtradas.map((o) => {
                const marcado = values.includes(o.value);
                return (
                  <li key={o.value}>
                    <button
                      type="button"
                      className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-[var(--surface-2)] ${
                        marcado ? "bg-[var(--surface-2)] font-medium" : ""
                      }`}
                      onClick={() => alternar(o.value)}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          marcado
                            ? "border-[var(--brand)] bg-[var(--brand)] text-black"
                            : "border-[var(--border)]"
                        }`}
                      >
                        {marcado && <Check className="h-3 w-3" />}
                      </span>
                      {o.label}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
