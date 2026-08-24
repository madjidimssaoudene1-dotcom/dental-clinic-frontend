import { LogOut, Stethoscope } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <main className="min-h-screen bg-slate-100 p-6 sm:p-10">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-600 text-white">
              <Stethoscope size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Dental Clinic Management</p>

              <h1 className="text-xl font-bold text-slate-900">
                Welcome, {user?.name}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={18} />
            Logout
          </button>
        </header>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-7">
          <p className="text-sm font-semibold uppercase tracking-wider text-cyan-600">
            Authentication successful
          </p>

          <h2 className="mt-2 text-2xl font-bold text-slate-900">
            Your protected dashboard is working
          </h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <UserInformation label="Name" value={user?.name} />
            <UserInformation label="Email" value={user?.email} />
            <UserInformation label="Role" value={user?.role} />
          </div>
        </section>
      </div>
    </main>
  );
}

// Reusable component for displaying user information.
function UserInformation({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p className="mt-2 font-semibold capitalize text-slate-800">
        {value || "Not available"}
      </p>
    </div>
  );
}

export default DashboardPage;
