import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Check, Clipboard, Landmark, RefreshCw, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type InvestorContact = {
  id: number;
  email: string;
};

type InvestorsResponse = {
  contacts: InvestorContact[];
  total: number;
};

export default function InvestorsPanel() {
  const [contacts, setContacts] = useState<InvestorContact[]>([]);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  const loadInvestors = useCallback(async () => {
    setLoading(true);
    setError(null);
    setCopyState("idle");
    try {
      const response = await fetch("/api/admin/investors", {
        credentials: "include",
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`No se pudo cargar el directorio (${response.status}).`);
      }
      const result = (await response.json()) as InvestorsResponse;
      if (!Array.isArray(result.contacts) || typeof result.total !== "number") {
        throw new Error("La respuesta del directorio no tiene el formato esperado.");
      }
      setContacts(result.contacts);
      setTotal(result.total);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Ocurrió un error al cargar el directorio.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInvestors();
  }, [loadInvestors]);

  const filteredContacts = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return contacts.filter((contact) => contact.email.toLocaleLowerCase().includes(needle));
  }, [contacts, query]);

  async function copyFilteredEmails() {
    if (!filteredContacts.length) return;
    setCopyState("idle");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(filteredContacts.map(({ email }) => email).join("\n"));
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <section
      aria-labelledby="investors-panel-title"
      className="overflow-hidden rounded-xl border border-[#d9e4df] bg-[#f8fbf9] text-[#18312d] shadow-sm"
    >
      <header className="flex flex-col gap-4 border-b border-[#dfe9e4] bg-[#edf5f0] px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#cfe3d8] bg-white text-[#18815f]">
            <Landmark className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#43806b]">NUXA · Directorio</p>
            <h2 id="investors-panel-title" className="mt-1 text-xl font-semibold tracking-tight text-[#18312d]">
              Contactos inversores
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-5 text-[#526b63]">
              Listado de direcciones facilitado para consulta; no verifica identidades ni acredita permiso de contacto.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => void loadInvestors()}
          disabled={loading}
          className="shrink-0 border-[#cbdcd3] bg-white text-[#24463c] hover:bg-[#f4faf6]"
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
          Actualizar
        </Button>
      </header>

      <div className="space-y-4 p-4 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-lg border border-[#dce8e2] bg-white px-4 py-3">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-[#eaf5ef] text-[#208462]">
              <Users className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#62766f]">Total del directorio</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums text-[#18312d]">{loading ? "—" : total}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-[#dce8e2] bg-white px-4 py-3">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-[#fff1e8] text-[#c15a2c]">
              <Search className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#62766f]">Coincidencias visibles</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums text-[#18312d]">
                {loading ? "—" : `${filteredContacts.length} / ${contacts.length}`}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71877f]" aria-hidden="true" />
            <Input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setCopyState("idle");
              }}
              placeholder="Buscar por email o dominio"
              aria-label="Buscar inversores por email o dominio"
              className="border-[#cfddd6] bg-white pl-9 text-[#18312d] placeholder:text-[#85958f] focus-visible:ring-[#248664]"
            />
          </div>
          <Button
            type="button"
            onClick={() => void copyFilteredEmails()}
            disabled={loading || !!error || filteredContacts.length === 0}
            className="shrink-0 bg-[#167b5b] text-white hover:bg-[#11684c] disabled:bg-[#a7bcb2]"
          >
            {copyState === "copied" ? (
              <Check className="mr-2 h-4 w-4" aria-hidden="true" />
            ) : (
              <Clipboard className="mr-2 h-4 w-4" aria-hidden="true" />
            )}
            {copyState === "copied" ? "Emails copiados" : "Copiar emails filtrados"}
          </Button>
        </div>

        {copyState !== "idle" && (
          <p
            role={copyState === "failed" ? "alert" : "status"}
            className={`text-sm ${copyState === "failed" ? "text-[#a43c32]" : "text-[#176b4f]"}`}
          >
            {copyState === "failed"
              ? "No se pudieron copiar los emails. Comprueba los permisos del portapapeles e inténtalo de nuevo."
              : `Se copiaron ${filteredContacts.length} ${filteredContacts.length === 1 ? "email" : "emails"} al portapapeles.`}
          </p>
        )}

        {error ? (
          <div role="alert" className="flex flex-col gap-3 rounded-lg border border-[#e9c3bd] bg-[#fff6f4] p-4 sm:flex-row sm:items-center">
            <AlertCircle className="h-5 w-5 shrink-0 text-[#ae493d]" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#6f2e27]">No se pudo cargar el directorio</p>
              <p className="mt-1 text-sm text-[#7d514b]">{error}</p>
            </div>
            <Button type="button" variant="outline" onClick={() => void loadInvestors()} className="border-[#dcb9b3] bg-white text-[#71382f] hover:bg-[#fffaf9]">
              Reintentar
            </Button>
          </div>
        ) : loading ? (
          <div className="space-y-3 rounded-lg border border-[#dce8e2] bg-white p-4" aria-label="Cargando contactos inversores" aria-busy="true">
            <div className="h-4 w-40 animate-pulse rounded bg-[#e7efeb]" />
            <div className="h-11 animate-pulse rounded-md bg-[#f0f5f2]" />
            <div className="h-11 animate-pulse rounded-md bg-[#f0f5f2]" />
            <div className="h-11 animate-pulse rounded-md bg-[#f0f5f2]" />
          </div>
        ) : filteredContacts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#ccddd4] bg-white px-5 py-10 text-center">
            <Users className="mx-auto mb-3 h-7 w-7 text-[#789087]" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#29473d]">
              {contacts.length === 0 ? "El directorio está vacío" : "No hay coincidencias"}
            </p>
            <p className="mt-1 text-sm text-[#62766f]">
              {contacts.length === 0 ? "Cuando haya contactos disponibles aparecerán aquí." : "Prueba con otro email o dominio."}
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-[#dce8e2] bg-white">
            <div className="flex items-center justify-between border-b border-[#e2ebe6] px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#60766d]">Direcciones de email</p>
              <span className="rounded-full bg-[#edf5f0] px-2.5 py-1 text-xs font-semibold tabular-nums text-[#296b53]">
                {filteredContacts.length}
              </span>
            </div>
            <ul className="divide-y divide-[#edf1ee]" aria-label="Contactos inversores">
              {filteredContacts.map((contact) => (
                <li key={contact.id} className="flex min-w-0 items-center gap-3 px-4 py-3 transition-colors hover:bg-[#f7faf8]">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e27a4c]" aria-hidden="true" />
                  <span className="min-w-0 break-all text-sm font-medium text-[#203d34]">{contact.email}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
