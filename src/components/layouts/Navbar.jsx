import { useAuth } from "../../hooks/useAuth";

function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();

  return (
    <header className="flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
      {/* Left side */}
      <div className="flex min-w-0 items-center gap-3">
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={onMenuClick}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-xl text-slate-600 transition hover:bg-slate-100 md:hidden"
          aria-label="Open menu"
        >
          ☰
        </button>

        {/* Page title */}
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold text-slate-800 sm:text-xl">
            Dental Clinic
          </h2>

          <p className="truncate text-xs text-slate-500 sm:text-sm">
            Clinic Management System
          </p>
        </div>
      </div>

      {/* User information */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        {/* User name and role */}
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-slate-800">
            {user?.name || "User"}
          </p>

          <p className="text-xs capitalize text-slate-500">
            {user?.role || "User"}
          </p>
        </div>

        {/* Avatar */}
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-100 text-sm font-semibold text-cyan-700 sm:h-10 sm:w-10">
          {user?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={logout}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:px-4 sm:text-sm"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
