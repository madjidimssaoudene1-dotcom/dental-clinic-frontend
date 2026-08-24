import { useAuth } from "../hooks/useAuth";

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-6">
      {/* Page title */}
      <div>
        <h2 className="text-xl font-semibold text-slate-800">Dental Clinic</h2>

        <p className="text-sm text-slate-500">Clinic Management System</p>
      </div>

      {/* User information */}
      <div className="flex items-center gap-4">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-slate-800">
            {user?.name || "User"}
          </p>

          <p className="text-xs capitalize text-slate-500">
            {user?.role || "User"}
          </p>
        </div>

        {/* Avatar */}
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-100 font-semibold text-cyan-700">
          {user?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
