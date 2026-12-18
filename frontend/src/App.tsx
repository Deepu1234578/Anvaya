
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DashboardPage from "./pages/Dashboard";
import GISExplorer from "./pages/GISExplorer";
import SmartRoutePlanner from "./pages/SmartRoutePlanner";
import ShipmentManagement from "./pages/ShipmentManagement";
import LogisticsHubs from "./pages/LogisticsHubs";
import AccessibilityIntelligence from "./pages/AccessibilityIntelligence";


import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import TitleScreen from "./pages/TitleScreen";

import ProtectedRoute from "./routes/ProtectedRoute";
import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";

type ModuleInfo = {
  title: string;
  description: string;
};

function ModuleWorkspace({ title, description }: ModuleInfo) {
  return (
    <div className="min-h-screen bg-[#05080d] text-white">
      <Sidebar />
      <Topbar />

      <main className="min-h-screen px-5 pb-12 pt-24 md:ml-64 md:px-8">
        <div className="mx-auto max-w-[1600px] space-y-7">
          <section>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-cyan-400">
              ANVAYA / INTELLIGENCE PLATFORM
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight">
              {title}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
              {description}
            </p>
          </section>

          <section className="rounded-xl border border-cyan-400/20 bg-[#0b141d] p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-400/10 text-xl text-cyan-300">
                ◈
              </span>

              <div>
                <h2 className="text-sm font-semibold text-white">
                  Module workspace connected
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Navigation is working. Module functionality is the next step.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

const newModules: {
  path: string;
  title: string;
  description: string;
}[] = [
  
  
  
  {
    path: "/risk-alerts",
    title: "Risk & Alerts",
    description: "Monitor road risks and transport disruptions.",
  },
  {
    path: "/ai-intelligence",
    title: "AI Intelligence",
    description: "Analyze logistics information using AI techniques.",
  },
  {
    path: "/analytics",
    title: "Analytics",
    description: "Explore regional comparisons and network statistics.",
  },
  {
    path: "/reports",
    title: "Reports",
    description: "Generate and manage logistics reports.",
  },
  {
    path: "/notifications",
    title: "Notifications",
    description: "View operational notifications and system messages.",
  },
  {
    path: "/data-management",
    title: "Data Management",
    description: "Inspect and manage geographic datasets.",
  },
  {
    path: "/admin",
    title: "Admin & Profile",
    description: "Manage platform profile and administration settings.",
  },
  {
    path: "/community",
    title: "Community Reporting",
    description: "Submit and review road and infrastructure reports.",
  },
];

function AppContent() {
  const location = useLocation();

  const isHomePage = location.pathname === "/";
  const [showTitle, setShowTitle] = useState(isHomePage);

  const showHome = !isHomePage || !showTitle;

  return (
    <>
      <AnimatePresence mode="wait">
        {isHomePage && showTitle && (
          <TitleScreen onComplete={() => setShowTitle(false)} />
        )}
      </AnimatePresence>

      <Routes>
        <Route
          path="/"
          element={showHome ? <Home /> : null}
        />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/gis" element={<GISExplorer />} />

          <Route
            path="/route-planner"
            element={<SmartRoutePlanner />}
          />
          <Route
              path="/shipments"
              element={
                <div className="min-h-screen bg-[#05080d] text-white">
                  <Sidebar />
                  <Topbar />
                  <main className="min-h-screen px-5 pb-12 pt-24 md:ml-64 md:px-8">
                    <ShipmentManagement />
                  </main>
                </div>
              }
            />
            <Route
              path="/hubs"
              element={
                <div className="min-h-screen bg-[#05080d] text-white">
                  <Sidebar />
                  <Topbar />
                  <main className="min-h-screen px-5 pb-12 pt-24 md:ml-64 md:px-8">
                    <LogisticsHubs />
                  </main>
                </div>
              }
            />
            <Route
              path="/accessibility"
              element={
                <div className="min-h-screen bg-[#05080d] text-white">
                  <Sidebar />
                  <Topbar />
                  <main className="min-h-screen px-5 pb-12 pt-24 md:ml-64 md:px-8">
                    <AccessibilityIntelligence />
                  </main>
                </div>
              }
            />

          {newModules.map((module) => (
            <Route
              key={module.path}
              path={module.path}
              element={
                <ModuleWorkspace
                  title={module.title}
                  description={module.description}
                />
              }
            />
          ))}
        </Route>
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
