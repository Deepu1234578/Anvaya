
import { NavLink } from "react-router-dom";

const menuItems = [
  { name: "Overview Dashboard", path: "/dashboard", icon: "⌂" },
  { name: "India GIS Explorer", path: "/gis", icon: "◎" },
  { name: "Smart Route Planner", path: "/route-planner", icon: "⇄" },
  { name: "Shipment Management", path: "/shipments", icon: "▣" },
  { name: "Logistics Hubs", path: "/hubs", icon: "⌖" },
  { name: "Accessibility Intelligence", path: "/accessibility", icon: "♿" },
  { name: "Risk & Alerts", path: "/risk-alerts", icon: "⚠" },
  { name: "AI Intelligence", path: "/ai-intelligence", icon: "✳" },
  { name: "Analytics", path: "/analytics", icon: "▥" },
  { name: "Reports", path: "/reports", icon: "▤" },
  { name: "Notifications", path: "/notifications", icon: "♢" },
  { name: "Data Management", path: "/data-management", icon: "▦" },
  { name: "Admin & Profile", path: "/admin", icon: "♙" },
  { name: "Community Reporting", path: "/community", icon: "⌖" },
];

function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 z-[1100] flex h-screen w-64 flex-col bg-slate-950 text-white">
      <div className="border-b border-slate-800 px-6 py-6">
        <h1 className="text-2xl font-bold tracking-wide">ANVAYA</h1>
        <p className="mt-1 text-xs text-slate-400">
          Logistics Intelligence
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto p-4">
        <p className="mb-3 px-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Workspace · 14 Modules
        </p>

        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `mb-2 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition ${
                isActive
                  ? "border border-cyan-400/20 bg-cyan-400/10 text-cyan-300"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <span className="w-5 text-center text-lg">{item.icon}</span>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-800 p-4">
        <div className="rounded-lg bg-slate-900 px-4 py-3">
          <p className="text-xs font-medium text-slate-300">
            ANVAYA Platform
          </p>
          <p className="mt-1 text-[10px] text-slate-500">
            National Logistics Intelligence
          </p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
