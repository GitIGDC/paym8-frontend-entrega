import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

type DashboardGroup = {
  id: number;
  name: string;
  description: string | null;
  membersCount: number;
  expensesCount: number;
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState<DashboardGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchGroups() {
      const res = await fetch("http://localhost:3001/groups");
      const data = await res.json();
      setGroups(data);
      setLoading(false);
    }
    fetchGroups();
  }, []);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto p-6 text-neutral-600 text-sm">
        Cargando dashboard...
      </div>
    );
  }

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-10">
      {/* encabezado general */}
      <section className="bg-white rounded-2xl shadow-[0_12px_24px_-8px_rgba(0,0,0,0.07)] border border-neutral-200 p-6 flex flex-col gap-4 md:flex-row md:justify-between md:items-start">
        {/* Lado izquierdo: título y descripción */}
        <div className="space-y-2">
          <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wide">
            Resumen general
          </div>
          <h1 className="text-[1.4rem] font-semibold text-neutral-900 leading-snug tracking-tight">
            Tus grupos y sus deudas
          </h1>
          <p className="text-sm text-neutral-600 max-w-lg leading-relaxed">
            Este panel muestra actividad reciente: cuántas personas hay en
            cada grupo, cuántos gastos registraron y acceso directo para ver
            quién le debe a quién.
          </p>
        </div>

        {/* Lado derecho: tarjeta de estado + CTA crear */}
        <div className="flex flex-col items-stretch gap-3 md:items-end">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 shadow-[0_0_20px_rgba(16,185,129,0.15)] min-w-[220px]">
            <div className="font-semibold text-emerald-800">
              {groups.length} grupo
              {groups.length === 1 ? "" : "s"}{" "}
              {groups.length === 1 ? "activo" : "activos"}
            </div>
            <div className="text-[12px] text-emerald-700 leading-snug">
              Tu día, tus grupos, tus cuentas.
              <br />
              Balance calculado automáticamente.
            </div>
          </div>

          {/* Botón crear (placeholder demo) */}
          <button
            className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-3 py-2 text-white text-xs font-medium hover:bg-emerald-700 active:bg-emerald-800 shadow-sm"
            onClick={() => alert("Crear grupo (POST /groups)")}
          >
            + Nuevo grupo
          </button>
        </div>
      </section>

      {/* display GRUPOS */}
      <section className="space-y-4">
        <h2 className="text-sm text-neutral-500 font-medium uppercase tracking-wide">
          Grupos
        </h2>

        {groups.length === 0 ? (
          <div className="text-sm text-neutral-500">
            Todavía no hay grupos cargados.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {groups.map((g) => (
              <article
                key={g.id}
                className="bg-white rounded-2xl border border-neutral-200 shadow-[0_12px_24px_-8px_rgba(0,0,0,0.07)] hover:shadow-[0_16px_32px_-8px_rgba(0,0,0,0.08)] transition-shadow p-5 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  {/* Header grupo + nombre + ID + estado */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3 min-w-0">
                      {/* iniciales Grupo */}
                      <div className="flex-shrink-0 rounded-lg bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-semibold px-2 py-1 leading-none shadow-[0_0_10px_rgba(16,185,129,0.15)]">
                        {g.name.slice(0, 2)}
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-lg font-semibold text-neutral-900 truncate">
                          {g.name}
                        </h3>
                        <p className="text-sm text-neutral-600 truncate">
                          {g.description || "Sin descripción"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      {/* activo/nuevo */}
                      <span
                        className={
                          g.expensesCount > 0
                            ? "rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-medium px-2 py-[2px] leading-none"
                            : "rounded-full bg-neutral-50 text-neutral-500 border border-neutral-300 text-[10px] font-medium px-2 py-[2px] leading-none"
                        }
                      >
                        {g.expensesCount > 0 ? "Activo" : "Nuevo"}
                      </span>

                      <span className="text-[10px] px-2 py-[2px] rounded-full bg-neutral-100 text-neutral-700 border border-neutral-300 font-medium leading-none">
                        ID {g.id}
                      </span>
                    </div>
                  </div>

                  {/* miembros y gastos con color condicional */}
                  <div className="flex flex-wrap gap-2 text-[12px]">
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-[2px] gap-1 ${
                        g.membersCount > 0
                          ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                          : "border-neutral-300 bg-neutral-50 text-neutral-600"
                      }`}
                    >
                      <span role="img" aria-hidden="true">
                        👥
                      </span>
                      {g.membersCount} miembro
                      {g.membersCount === 1 ? "" : "s"}
                    </span>

                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-[2px] gap-1 ${
                        g.expensesCount > 0
                          ? "border-yellow-300 bg-yellow-50 text-yellow-700"
                          : "border-neutral-300 bg-neutral-50 text-neutral-600"
                      }`}
                    >
                      <span role="img" aria-hidden="true">
                        💸
                      </span>
                      {g.expensesCount} gasto
                      {g.expensesCount === 1 ? "" : "s"}
                    </span>
                  </div>

                  {/* grupo vacío  */}
                  {g.membersCount === 0 && (
                    <div className="text-[11px] text-neutral-500 bg-neutral-50 border border-neutral-200 rounded-lg px-2 py-2 leading-snug">
                      Este grupo todavía no tiene miembros ni gastos.
                      <br />
                      Abrilo y cargá un gasto — se divide automáticamente cuando haya integrantes.
                    </div>
                  )}
                </div>

                {/* CTA */}
                <div className="pt-4 flex flex-col gap-1">
                  <button
                    className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-3 py-2 text-white text-xs font-medium hover:bg-emerald-700 active:bg-emerald-800"
                    onClick={() => navigate(`/groups/${g.id}`)}
                  >
                    Abrir grupo →
                  </button>
                  <div className="text-[10px] text-neutral-500 leading-snug">
                    Ver balance, gastos y quién debe a quién.
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Nota explicativa  */}
      <section className="text-[11px] text-neutral-500 leading-relaxed max-w-xl">
        Desde acá entrás a cada grupo, ves miembros, gastos, balances acumulados,
        y cargás un gasto nuevo que se reparte entre todos automáticamente.
      </section>
    </main>
  );
}
