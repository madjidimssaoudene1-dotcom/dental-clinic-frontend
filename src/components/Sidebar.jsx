import { NavLink } from "react-router";

function Sidebar() {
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
    <aside className="flex h-screen w-64 flex-col bg-slate-900 text-white">
      {/* Logo */}
      <div className="flex h-20 items-center border-b border-slate-700 px-6">
        <div>
          <h1 className="text-xl font-bold">DentalCare</h1>
          <p className="text-xs text-slate-400">Clinic Management</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-6">
        {navigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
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
      <div className="border-t border-slate-700 p-4">
        <p className="text-xs text-slate-500">Dental Clinic Management</p>
      </div>
    </aside>
  );
}

export default Sidebar;
