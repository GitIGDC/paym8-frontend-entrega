import { Link, NavLink } from "react-router-dom";

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-3 select-none">
      {/* deco */}
      <div className="h-9 w-9 rounded-xl bg-emerald-600/10 border border-emerald-600/20 flex items-center justify-center">
        <span className="text-emerald-700 text-lg font-black tracking-tight">P8</span>
      </div>

      {/* Nombre */}
      <div className="leading-tight">
        <div className="text-xl font-black tracking-tight text-neutral-900">
          PayM8
        </div>
        <div className="text-[11px] text-neutral-500">
          dividir gastos fácil
        </div>
      </div>
    </Link>
  );
}

export default function Header() {
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-neutral-200">
      {/* sup */}
      <div className="h-[3px] w-full bg-emerald-500" />

      <div className="max-w-5xl mx-auto flex flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <Brand />
          {/* tagline deco */}
          <div className="hidden md:block text-[11px] text-neutral-400 ml-2">
          · Desarrollado con MySQL + React + Node
          </div>
        </div>

        {/* navegación Dashboard */}
        <nav className="flex items-center gap-2 text-sm font-medium">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              [
                "px-3 py-2 rounded-lg transition-colors",
                isActive
                  ? "text-emerald-700 bg-emerald-50 border border-emerald-200"
                  : "text-neutral-600 hover:text-emerald-700 hover:bg-emerald-50 hover:border-emerald-200 border border-transparent",
              ].join(" ")
            }
          >
            Dashboard
          </NavLink>

          <NavLink
            to="/"
            className={({ isActive }) =>
              [
                "px-3 py-2 rounded-lg transition-colors",
                isActive
                  ? "text-emerald-700 bg-emerald-50 border border-emerald-200"
                  : "text-neutral-600 hover:text-emerald-700 hover:bg-emerald-50 hover:border-emerald-200 border border-transparent",
              ].join(" ")
            }
          >
            Grupos
          </NavLink>

          <NavLink
            to="/groups/1"
            className={({ isActive }) =>
              [
                "px-3 py-2 rounded-lg transition-colors",
                isActive
                  ? "text-emerald-700 bg-emerald-50 border border-emerald-200"
                  : "text-neutral-600 hover:text-emerald-700 hover:bg-emerald-50 hover:border-emerald-200 border border-transparent",
              ].join(" ")
            }
          >
            Último grupo
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
