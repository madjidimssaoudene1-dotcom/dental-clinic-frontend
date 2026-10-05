import { NavLink } from "react-router";

function Sidebar({ isOpen, onClose }) {
  const navigation = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: "🏠",
    },
    {
      name: "Patients",
      path: "/patients",
      icon: "👥",
    },
    {
      name: "Appointments",
      path: "/appointments",
      icon: "📅",
    },
    {
      name: "Treatments",
      path: "/treatments",
      icon: "🦷",
    },
    {
      name: "Dental Chart",
      path: "/dental-chart",
      icon: "🗺️",
    },
    {
      name: "Prescriptions",
      path: "/prescriptions",
      icon: "💊",
    },
    {
      name: "Documents",
      path: "/documents",
      icon: "📄",
    },
    {
      name: "Users",
      path: "/users",
      icon: "👤",
    },
  ];

  return (
    <>
      {/* Mobile overlay */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 md:hidden ${
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col bg-slate-900 text-white transition-transform duration-300 md:static md:z-auto md:h-screen md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-slate-700 px-6">
          <div>
            <h1 className="text-xl font-bold">DentalCare</h1>

            <p className="text-xs text-slate-400">Clinic Management</p>
          </div>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white md:hidden"
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-cyan-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <span className="text-lg">{item.icon}</span>

              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="shrink-0 border-t border-slate-700 p-4">
          <p className="text-xs text-slate-500">Dental Clinic Management</p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
