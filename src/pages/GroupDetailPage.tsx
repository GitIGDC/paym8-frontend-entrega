import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import GroupSwitcher from "../components/GroupSwitcher";
 

type Member = {
  id: number;
  name: string;
  email: string;
};

type ExpenseSummary = {
  id: number;
  description: string;
  amount: string;
  payerName: string;
  date: string;
};

type GroupDetailResponse = {
  id: number;
  name: string;
  description: string | null;
  members: Member[];
  expenses: ExpenseSummary[];
};

// detalle completo de /expenses/:id
type ExpenseShare = {
  memberId: number;
  memberName: string;
  owedAmount: string; // viene como string desde el back
};

type ExpenseFull = {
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

type BalanceEntry = {
  memberName: string;
  net: number; // positivo => a favor ,negativo => debe
};

export default function GroupDetailPage() {
  const { id } = useParams(); //  /groups/:id
  const navigate = useNavigate();

  // datos del grupo actual
  const [group, setGroup] = useState<GroupDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // lista de todos los grupos (para el selector de grupo arriba a la derecha)
  const [allGroups, setAllGroups] = useState<
    { id: number; name: string }[]
  >([]);

  // form "Agregar gasto dividido"
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [payerId, setPayerId] = useState<number | "">("");

  // balance calculado (quién debe / quién está a favor)
  const [balances, setBalances] = useState<BalanceEntry[]>([]);

  // Cargar lista de TODOS los grupos para el selector
  async function loadAllGroups() {
    const res = await fetch("http://localhost:3001/groups");
    const data = await res.json();
    // aca solo con id y name
    setAllGroups(
      data.map((g: any) => ({
        id: g.id,
        name: g.name,
      }))
    );
  }

  // Cargar datos del grupo actual + calcular balance
  async function loadGroupAndBalance() {
    if (!id) return;

    // 1. Traer el grupo actual
    const res = await fetch(`http://localhost:3001/groups/${id}`);
    const data: GroupDetailResponse = await res.json();

    setGroup(data);
    setLoading(false);


    if (data.members.length > 0 && payerId === "") {
      setPayerId(data.members[0].id);
    }

    // 2. Traer detalles de cada gasto 
    const expenseDetails: ExpenseFull[] = await Promise.all(
      data.expenses.map(async (exp) => {
        const r = await fetch(
          `http://localhost:3001/expenses/${exp.id}`
        );
        return await r.json();
      })
    );

    // 3. Calcular el balance neto por miembro
    // net > 0  => esta persona está "a favor" 
    // net < 0  => esta persona "debe" 
    const running: Record<string, number> = {};

    // inicializamos todos en 0
    data.members.forEach((m) => {
      running[m.name] = 0;
    });

    expenseDetails.forEach((exp) => {
      const payerName = exp.payer?.name ?? "???";
      exp.shares.forEach((share) => {
        const owed = Number(share.owedAmount);

        if (share.memberId !== exp.payer.id) {
          // este miembro le debe al payer
          running[payerName] += owed;
          running[share.memberName] -= owed;
        }
      });
    });

    // aca array para render
    const result: BalanceEntry[] = Object.entries(running).map(
      ([memberName, net]) => ({
        memberName,
        net,
      })
    );

    setBalances(result);
  }

  // Efecto inicial / cuando cambia el grupo en la URL
  useEffect(() => {
    loadGroupAndBalance();
    loadAllGroups();
  }, [id]);

  // handler para crear gasto dividido
  async function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    if (!group) return;
    if (!payerId) return;

    await fetch("http://localhost:3001/expenses/split", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        groupId: group.id,
        description: desc,
        amount: Number(amount),
        payerId: payerId,
      }),
    });

    // limpiar form
    setDesc("");
    setAmount("");

    //  datos del grupo y balances
    loadGroupAndBalance();
  }

  if (loading || !group) {
    return (
      <div className="p-4 max-w-2xl mx-auto text-neutral-600">
        Cargando grupo...
      </div>
    );
  }

  return (
    <main className="max-w-2xl mx-auto p-4 space-y-8">
      {/* HEADER DEL GRUPO */}
      <section className="bg-white rounded-2xl shadow-[0_12px_24px_-8px_rgba(0,0,0,0.07)] border border-neutral-200 p-4 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        {/* Columna izquierda: volver, nombre del grupo, descripción */}
        <div className="space-y-2">
          {/* Link volver */}
          <button
            className="text-emerald-600 text-xs font-medium hover:underline"
            onClick={() => navigate("/")}
          >
            ← Volver a grupos
          </button>

          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              {/* nombre con pill */}
              <div className="flex items-center flex-wrap gap-2">
                <h1 className="text-xl font-semibold text-neutral-900 leading-tight">
                  {group.name}
                </h1>

                <span className="text-[10px] px-2 py-[2px] rounded-full bg-neutral-100 text-neutral-700 border border-neutral-300 font-medium leading-none">
                  ID {group.id}
                </span>
              </div>

              <p className="text-sm text-neutral-600 leading-relaxed">
                {group.description || "Sin descripción"}
              </p>
            </div>
          </div>
        </div>

        {/* Columna derecha: selector de grupo */}
        <div className="w-full md:w-auto">
          <label className="block text-[10px] font-medium text-neutral-500 uppercase tracking-wide mb-1">
            Grupo activo
          </label>

          <GroupSwitcher
            groups={allGroups} // lista [{id, name}]
            currentGroupId={group.id}
            onChange={(newId) => navigate(`/groups/${newId}`)}
          />
        </div>
      </section>

      {/* 1. Balance del grupo */}
      <section className="bg-white rounded-xl shadow border border-neutral-200 p-4 space-y-3">
        <h2 className="text-lg font-semibold text-neutral-900 flex items-baseline gap-2">
          <span className="text-[11px] rounded-md bg-neutral-900 text-white px-2 py-[2px] leading-none font-mono">
            1
          </span>
          <span>Balance del grupo</span>
        </h2>

        {group.expenses.length === 0 ? (
          <p className="text-sm text-neutral-500">
            Todavía no hay gastos, nadie le debe a nadie.
          </p>
        ) : (
          <ul className="text-sm text-neutral-800 space-y-2">
            {balances.map((b) => {
              if (b.net > 0) {
                return (
                  <li
                    key={b.memberName}
                    className="flex justify-between border border-green-200 bg-green-50 text-green-800 rounded-lg px-3 py-2"
                  >
                    <span className="font-medium">{b.memberName}</span>
                    <span className="text-sm">
                      está a favor ${b.net.toFixed(2)} 
                    </span>
                  </li>
                );
              } else if (b.net < 0) {
                return (
                  <li
                    key={b.memberName}
                    className="flex justify-between border border-red-200 bg-red-50 text-red-800 rounded-lg px-3 py-2"
                  >
                    <span className="font-medium">{b.memberName}</span>
                    <span className="text-sm">
                      debe ${Math.abs(b.net).toFixed(2)}
                    </span>
                  </li>
                );
              } else {
                return (
                  <li
                    key={b.memberName}
                    className="flex justify-between border border-neutral-200 bg-neutral-50 text-neutral-700 rounded-lg px-3 py-2"
                  >
                    <span className="font-medium">{b.memberName}</span>
                    <span className="text-sm">está saldado</span>
                  </li>
                );
              }
            })}
          </ul>
        )}

        <p className="text-[11px] text-neutral-500 leading-relaxed">
          Este resumen se calcula sumando todos los gastos del grupo. Si alguien
          pagó por todos, aparece “a favor”. Si alguien debe plata, aparece
          “debe”. 
        </p>
      </section>

      {/* 2. Miembros */}
      <section className="bg-white rounded-xl shadow border border-neutral-200 p-4">
        <h2 className="text-lg font-semibold text-neutral-900 mb-3 flex items-baseline gap-2">
          <span className="text-[11px] rounded-md bg-neutral-900 text-white px-2 py-[2px] leading-none font-mono">
            2
          </span>
          <span>Miembros del grupo ({group.members.length})</span>
        </h2>

        {group.members.length === 0 ? (
          <p className="text-sm text-neutral-500">
            No hay miembros en este grupo.
          </p>
        ) : (
          <ul className="space-y-2">
            {group.members.map((m) => (
              <li
                key={m.id}
                className="flex items-start justify-between text-sm"
              >
                <div>
                  <div className="font-medium text-neutral-900">
                    {m.name}
                  </div>
                  <div className="text-neutral-500 text-xs">{m.email}</div>
                </div>
                <div className="text-[10px] uppercase text-neutral-400 tracking-wide">
                  ID {m.id}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 3. Gastos */}
      <section className="bg-white rounded-xl shadow border border-neutral-200 p-4 space-y-4">
        <h2 className="text-lg font-semibold text-neutral-900 flex items-baseline gap-2">
          <span className="text-[11px] rounded-md bg-neutral-900 text-white px-2 py-[2px] leading-none font-mono">
            3
          </span>
          <span>Gastos del grupo ({group.expenses.length})</span>
        </h2>

        {group.expenses.length === 0 ? (
          <p className="text-sm text-neutral-500">
            No hay gastos registrados.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-neutral-100 text-neutral-700 text-left uppercase text-xs tracking-wide">
              <tr>
                <th className="px-3 py-2">Descripción</th>
                <th className="px-3 py-2 text-center">Monto</th>
                <th className="px-3 py-2 text-center">Pagó</th>
                <th className="px-3 py-2 text-right"></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-neutral-200">
              {group.expenses.map((exp) => (
                <tr key={exp.id}>
                  <td className="px-3 py-2">
                    <div className="text-neutral-900 font-medium">
                      {exp.description}
                    </div>
                    <div className="text-neutral-500 text-xs">
                      {new Date(exp.date).toLocaleDateString("es-AR", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-center font-medium text-neutral-800">
                    ${exp.amount}
                  </td>
                  <td className="px-3 py-2 text-center text-neutral-700">
                    {exp.payerName}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      className="text-emerald-600 text-xs font-medium hover:text-emerald-700 hover:underline"
                      onClick={() => {
                        navigate(`/expenses/${exp.id}`);
                      }}
                    >
                      Ver detalle →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* 4. Form: Agregar gasto dividido */}
      <section className="bg-white rounded-xl shadow border border-neutral-200 p-4 space-y-4">
        <h2 className="text-lg font-semibold text-neutral-900 flex items-baseline gap-2">
          <span className="text-[11px] rounded-md bg-neutral-900 text-white px-2 py-[2px] leading-none font-mono">
            4
          </span>
          <span>Agregar gasto dividido</span>
        </h2>

        <form
          onSubmit={handleAddExpense}
          className="space-y-4 text-sm text-neutral-800"
        >
          {/* Descripción */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-600 uppercase tracking-wide">
              Descripción
            </label>
            <input
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Ej: Supermercado"
              required
            />
          </div>

          {/* Monto */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-600 uppercase tracking-wide">
              Monto total ($)
            </label>
            <input
              type="number"
              min="0"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Ej: 12000"
              required
            />
          </div>

          {/* Pagó (selector estilizado verde tipo GroupSwitcher) */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-600 uppercase tracking-wide">
              Pagó
            </label>

            <select
              className={[
                "appearance-none",
                "w-full",
                "rounded-lg border border-emerald-300 bg-emerald-50",
                "text-sm font-medium text-emerald-800",
                "px-3 py-2 pr-8",
                "shadow-[0_0_10px_rgba(16,185,129,0.15)]",
                "hover:bg-white hover:text-emerald-900 hover:shadow-md hover:border-emerald-400",
                "focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500",
                "cursor-pointer",
              ].join(" ")}
              value={payerId}
              onChange={(e) => setPayerId(Number(e.target.value))}
              required
            >
              {group.members.map((m) => (
                <option key={m.id} value={m.id} className="text-neutral-900">
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Botón submit */}
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-3 py-2 text-white text-sm font-medium hover:bg-emerald-700 active:bg-emerald-800"
          >
            + Agregar gasto
          </button>
        </form>

        <p className="text-[11px] text-neutral-500 leading-relaxed">
          Cuando cargás un gasto, el backend divide el monto entre TODOS los
          miembros del grupo y guarda cuánto debe cada uno.
        </p>
      </section>
    </main>
  );
}
