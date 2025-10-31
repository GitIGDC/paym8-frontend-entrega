import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

type GroupListItem = {
  id: number;
  name: string;
  description: string | null;
  membersCount: number;
  expensesCount: number;
};

export default function GroupsListPage() {
  const navigate = useNavigate();

  const [groups, setGroups] = useState<GroupListItem[]>([]);
  const [loading, setLoading] = useState(true);

  // campos del form
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  // cargar grupos
  useEffect(() => {
    async function fetchGroups() {
      const res = await fetch("http://localhost:3001/groups");
      const data = await res.json();
      setGroups(data);
      setLoading(false);
    }
    fetchGroups();
  }, []);

  async function handleCreateGroup(e: React.FormEvent) {
    e.preventDefault();

    const res = await fetch("http://localhost:3001/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        description: newDesc,
        memberIds: [], // proximamente 
      }),
    });

    const created = await res.json();

    // actualizar la lista local sin recargar
    setGroups((prev) => [
      ...prev,
      {
        id: created.id,
        name: created.name,
        description: created.description ?? null,
        membersCount: 0,
        expensesCount: 0,
      },
    ]);

    setNewName("");
    setNewDesc("");
  }

  if (loading) {
    return (
      <div className="p-4 text-center text-neutral-600">
        Cargando grupos...
      </div>
    );
  }

  return (
    <main className="max-w-2xl mx-auto p-4 space-y-8">
      {/* Header */}
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold text-neutral-900">
          Grupos
        </h1>
        <p className="text-sm text-neutral-600">
          Estos son los grupos guardados a los que perteneces.
        </p>
      </section>

      {/* Tabla de grupos */}
      <section className="bg-white rounded-xl shadow border border-neutral-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-100 text-neutral-700 text-left uppercase text-xs tracking-wide">
            <tr>
              <th className="px-4 py-2">Grupo</th>
              <th className="px-4 py-2 text-center">Miembros</th>
              <th className="px-4 py-2 text-center">Gastos</th>
              <th className="px-4 py-2 text-right"></th>
            </tr>
          </thead>

          <tbody className="divide-y divide-neutral-200 bg-white">
            {groups.map((g) => (
              <tr key={g.id}>
                <td className="px-4 py-3">
                  <div className="font-medium text-neutral-900">
                    {g.name}
                  </div>
                  <div className="text-xs text-neutral-500">
                    {g.description || "Sin descripción"}
                  </div>
                </td>

                <td className="px-4 py-3 text-center text-neutral-800 font-medium">
                  {g.membersCount}
                </td>

                <td className="px-4 py-3 text-center text-neutral-800 font-medium">
                  {g.expensesCount}
                </td>

                <td className="px-4 py-3 text-right">
                  <button
                    className="text-emerald-600 text-xs font-medium hover:underline"
                    onClick={() => {
                      navigate(`/groups/${g.id}`);
                    }}
                  >
                    Ver detalle →
                  </button>
                </td>
              </tr>
            ))}

            {groups.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-8 text-center text-neutral-500 text-sm"
                >
                  No hay grupos todavía.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {/* Formulario crear grupo */}
      <section className="bg-white rounded-xl shadow border border-neutral-200 p-4 space-y-4">
        <h2 className="text-lg font-semibold text-neutral-900">
          Crear nuevo grupo
        </h2>

        <form
          onSubmit={handleCreateGroup}
          className="space-y-4 text-sm text-neutral-800"
        >
          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-600 uppercase tracking-wide">
              Nombre
            </label>
            <input
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ej: Viaje a Bariloche"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-600 uppercase tracking-wide">
              Descripción
            </label>
            <input
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Ej: Gastos del viaje"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-3 py-2 text-white text-sm font-medium hover:bg-blue-700 active:bg-blue-800"
          >
            + Crear grupo
          </button>
        </form>
      </section>
    </main>
  );
}
