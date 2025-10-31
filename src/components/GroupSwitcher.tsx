type GroupSwitcherProps = {
  groups: { id: number; name: string }[];
  currentGroupId: number;
  onChange: (newId: number) => void;
};

export default function GroupSwitcher({
  groups,
  currentGroupId,
  onChange,
}: GroupSwitcherProps) {
  return (
    <div className="inline-flex items-center">
      <div className="relative">
        <select
          className={[
            "appearance-none",
            "rounded-lg border border-emerald-300 bg-emerald-50",
            "text-sm font-medium text-emerald-800",
            "px-3 py-2 pr-8",
            "shadow-[0_0_10px_rgba(16,185,129,0.15)]",
            "hover:bg-white hover:text-emerald-900 hover:shadow-md hover:border-emerald-400",
            "focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500",
            "cursor-pointer",
            "min-w-[140px]",
          ].join(" ")}
          value={currentGroupId}
          onChange={(e) => onChange(Number(e.target.value))}
        >
          {groups.map((g) => (
            <option
              key={g.id}
              value={g.id}
              className="text-neutral-900"
            >
              {g.name}
            </option>
          ))}
        </select>

        {/* Flechita abajo */}
        <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-emerald-700 text-xs">
          ▼
        </div>
      </div>
    </div>
  );
}
