import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

type ExpenseShare = {
  memberId: number;
  memberName: string;
  owedAmount: string;
};

type ExpenseDetail = {
  id: number;
  groupId: number;
  description: string;
  amount: string;
  payer: {
    id: number;
    name: string;
  };
  date: string;
  shares: ExpenseShare[];
};

export default function ExpenseDetailPage() {
  const { expenseId } = useParams();
  const navigate = useNavigate();

  const [expense, setExpense] = useState<ExpenseDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // cargar gasto
  useEffect(() => {
    async function fetchExpense() {
      const res = await fetch(
        `http://localhost:3001/expenses/${expenseId}`
      );
      const data = await res.json();
      setExpense(data);
      setLoading(false);
    }
    fetchExpense();
  }, [expenseId]);

  // borrar gasto
  async function handleDelete() {
    if (!expense) return;

    const sure = window.confirm(
      `¿Seguro que querés eliminar el gasto "${expense.description}"?`
    );
    if (!sure) return;

    const resp = await fetch(
      `http://localhost:3001/expenses/${expense.id}`,
      {
        method: "DELETE",
      }
    );

    if (!resp.ok) {
      alert("No se pudo borrar el gasto en el servidor 😕");
      return;
    }

    navigate(`/groups/${expense.groupId}`);
  }

  // loader inicial / gasto no encontrado
  if (loading || !expense) {
    return (
      <div className="p-4 max-w-md mx-auto text-neutral-600 text-sm">
        Cargando gasto...
      </div>
    );
  }

  // A partir de acá, expense no es NULL

  return (
    <main className="max-w-md mx-auto p-4 space-y-6">
      {/* Volver */}
      <section className="space-y-2">
        <button
          className="text-emerald-600 text-xs font-medium hover:underline"
          onClick={() => navigate(`/groups/${expense!.groupId}`)}
        >
          ← Volver al grupo
        </button>

        <h1 className="text-xl font-semibold text-neutral-900">
          {expense!.description}
        </h1>

        <div className="text-xs text-neutral-500">
          {new Date(expense!.date).toLocaleDateString("es-AR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          })}
        </div>
      </section>

      {/* Resumen */}
      <section className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-4 text-sm text-neutral-700 space-y-2">
        <h2 className="text-lg font-semibold text-neutral-900">
          Resumen
        </h2>

        <div className="flex justify-between">
          <span className="text-neutral-500">Monto total</span>
          <span className="font-semibold text-neutral-900">
            ${expense!.amount}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-neutral-500">Pagó</span>
          <span className="font-semibold text-neutral-900">
            {expense!.payer?.name}
          </span>
        </div>

        <p className="text-[11px] text-neutral-500 leading-relaxed">
          Este gasto fue agregado al grupo y automáticamente se dividió
          entre los integrantes.
        </p>
      </section>

      {/* Quién debe cuánto */}
      <section className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-4 text-sm text-neutral-800">
        <h2 className="text-lg font-semibold text-neutral-900 mb-3">
          ¿Quién le debe cuánto?
        </h2>

        {expense!.shares.length === 0 ? (
          <p className="text-sm text-neutral-500">
            No hay división registrada.
          </p>
        ) : (
          <ul className="space-y-3">
            {expense!.shares.map((share) => (
              <li
                key={share.memberId}
                className="flex items-start justify-between"
              >
                <div>
                  <div className="font-medium text-neutral-900">
                    {share.memberName}
                  </div>
                  <div className="text-[11px] text-neutral-500 uppercase tracking-wide">
                    ID {share.memberId}
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-semibold text-neutral-900">
                    ${share.owedAmount}
                  </div>
                  <div className="text-[11px] text-neutral-500">
                    debe de este gasto
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Acciones */}
      <section className="space-y-2">
        <button
          onClick={handleDelete}
          className="w-full inline-flex items-center justify-center rounded-lg bg-red-600 px-3 py-2 text-white text-sm font-medium hover:bg-red-700 active:bg-red-800"
        >
           Eliminar gasto
        </button>

        <p className="text-[11px] text-neutral-500 leading-relaxed">
          Eliminar borra este gasto y su reparto de deuda. 
        </p>
      </section>
    </main>
  );
}
