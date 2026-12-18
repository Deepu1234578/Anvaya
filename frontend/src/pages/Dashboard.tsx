
import { useEffect, useState } from "react";
import {
  GeoJSON,
  MapContainer,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { Link } from "react-router-dom";

import IndiaStateLabels, {
  INDIA_BOUNDS,
} from "../components/maps/IndiaStateLabels";

import "leaflet/dist/leaflet.css";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";

import {
  getOverviewStats,
  type OverviewStats,
} from "../api/overview";

import {
  getDistrictMap,
  type DistrictFeatureCollection,
} from "../api/gis";

// --------------------------------------------------
// ANVAYA INTELLIGENCE MODULES
// --------------------------------------------------

const modules = [
  {
    number: "01",
    name: "Overview",
    description: "National logistics network statistics and system status.",
    icon: "◈",
    status: "ACTIVE",
    route: "/dashboard",
  },
  {
    number: "02",
    name: "India GIS Explorer",
    description: "Explore district boundaries, road networks and map layers.",
    icon: "◎",
    status: "ACTIVE",
    route: "/gis",
  },
  {
    number: "03",
    name: "Smart Route Planner",
    description: "Calculate and optimize routes using available road data.",
    icon: "⇄",
    status: "ACTIVE",
    route: "/route-planner",
  },
  {
    number: "04",
    name: "Shipment Management",
    description: "Create, manage and track logistics shipments.",
    icon: "▣",
    status: "IN DEVELOPMENT",
  },
  {
    number: "05",
    name: "Logistics Hubs",
    description: "Manage warehouses, terminals and transport facilities.",
    icon: "⌂",
    status: "IN DEVELOPMENT",
  },
  {
    number: "06",
    name: "Accessibility Intelligence",
    description: "Analyze regional connectivity and infrastructure access.",
    icon: "◎",
    status: "IN DEVELOPMENT",
  },
  {
    number: "07",
    name: "Risk & Alerts",
    description: "Monitor verified road risks and transport disruptions.",
    icon: "⚠",
    status: "IN DEVELOPMENT",
  },
  {
    number: "08",
    name: "AI Intelligence",
    description: "Predictive analysis for logistics and network conditions.",
    icon: "✳",
    status: "IN DEVELOPMENT",
  },
  {
    number: "09",
    name: "Analytics",
    description: "Regional comparisons, indicators and network trends.",
    icon: "▥",
    status: "IN DEVELOPMENT",
  },
  {
    number: "10",
    name: "Reports",
    description: "Generate downloadable reports from verified records.",
    icon: "▤",
    status: "IN DEVELOPMENT",
  },
  {
    number: "11",
    name: "Notifications",
    description: "Operational notifications and system messages.",
    icon: "♢",
    status: "IN DEVELOPMENT",
  },
  {
    number: "12",
    name: "Data Management",
    description: "Import, validate and update geographic datasets.",
    icon: "▦",
    status: "IN DEVELOPMENT",
  },
  {
    number: "13",
    name: "Admin & Profile",
    description: "Manage platform users, roles and permissions.",
    icon: "♙",
    status: "IN DEVELOPMENT",
  },
  {
    number: "14",
    name: "Community Reporting",
    description: "Submit and verify road and infrastructure conditions.",
    icon: "⌖",
    status: "IN DEVELOPMENT",
  },
];

// --------------------------------------------------
// FIT INDIA MAP TO DISTRICT GEOGRAPHY
// --------------------------------------------------

function IndiaMapBounds({
  districts,
}: {
  districts: DistrictFeatureCollection;
}) {
  const map = useMap();

  useEffect(() => {
    if (!districts.features.length) return;

    const layer = L.geoJSON(
      districts as unknown as GeoJSON.GeoJsonObject
    );

    const bounds = layer.getBounds();

    if (bounds.isValid()) {
      map.fitBounds(bounds, {
        padding: [18, 18],
        maxZoom: 5,
      });
    }
  }, [districts, map]);

  return null;
}

// --------------------------------------------------
// DASHBOARD
// --------------------------------------------------

function Dashboard() {
  const [stats, setStats] = useState<OverviewStats | null>(null);

  const [districts, setDistricts] =
    useState<DistrictFeatureCollection | null>(null);

  const [statsLoading, setStatsLoading] = useState(true);
  const [mapLoading, setMapLoading] = useState(true);

  const [statsError, setStatsError] = useState("");
  const [mapError, setMapError] = useState("");

  // Load dashboard statistics
  useEffect(() => {
    let active = true;

    getOverviewStats()
      .then((data) => {
        if (!active) return;

        setStats(data);
        setStatsError("");
      })
      .catch((error) => {
        console.error("ANVAYA statistics API:", error);

        if (active) {
          setStatsError("Unable to connect to the statistics API.");
        }
      })
      .finally(() => {
        if (active) setStatsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Load actual district geography from PostGIS
  useEffect(() => {
    let active = true;

    getDistrictMap()
      .then((data) => {
        if (!active) return;

        if (!data || !Array.isArray(data.features)) {
          throw new Error("Invalid district GeoJSON response");
        }

        setDistricts(data);
        setMapError("");
      })
      .catch((error) => {
        console.error("ANVAYA district GIS API:", error);

        if (active) {
          setMapError(
            "Unable to load district boundaries. Check the GIS API."
          );
        }
      })
      .finally(() => {
        if (active) setMapLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Format statistics
  const formatNumber = (value: number | undefined) => {
    if (statsLoading) return "...";

    if (!stats || value === undefined || value === null) {
      return "—";
    }

    return new Intl.NumberFormat("en-IN").format(value);
  };

  const apiConnected = Boolean(stats);
  const activeModules = modules.filter(
    (module) => module.status === "ACTIVE"
  ).length;

  return (
    <div className="min-h-screen bg-[#05080d] text-white">
      <Sidebar />
      <Topbar />

      <main className="min-h-screen px-5 pb-12 pt-24 md:ml-64 md:px-8">
        <div className="mx-auto max-w-[1600px] space-y-7">

          {/* HEADER */}

          <section className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-cyan-400">
                ANVAYA / NATIONAL COMMAND CENTRE
              </p>

              <h1 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl">
                India Logistics Intelligence
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                Monitor geographic infrastructure, transportation networks
                and logistics data through one integrated intelligence platform.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#0b141d] px-4 py-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    apiConnected
                      ? "bg-emerald-400"
                      : statsLoading
                        ? "bg-yellow-400"
                        : "bg-red-400"
                  }`}
                />

                <span className="text-xs text-slate-300">
                  {statsLoading
                    ? "Connecting..."
                    : apiConnected
                      ? "Statistics API connected"
                      : "Statistics API unavailable"}
                </span>
              </div>

              <div className="rounded-full border border-cyan-400/20 bg-cyan-400/5 px-4 py-2 text-xs font-medium text-cyan-300">
                INDIA PLATFORM
              </div>
            </div>
          </section>

          {/* NATIONAL NETWORK INDICATORS */}

          <section>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  National Network Indicators
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Live counts from the current PostGIS database
                </p>
              </div>

              <span className="text-[10px] uppercase tracking-wider text-slate-500">
                DATABASE METRICS
              </span>
            </div>

            {statsError && (
              <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-300">
                {statsError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: "Total Road Records",
                  value: formatNumber(stats?.total_roads),
                  detail: "Records in current road dataset",
                  icon: "↔",
                },
                {
                  label: "District Boundaries",
                  value: formatNumber(stats?.total_districts),
                  detail: "Geographic district records",
                  icon: "◈",
                },
                {
                  label: "Named Roads",
                  value: formatNumber(stats?.named_roads),
                  detail: "Road records with names",
                  icon: "⌖",
                },
                {
                  label: "Roads With Risk Data",
                  value: formatNumber(stats?.roads_with_risk_data),
                  detail: "Records with risk information",
                  icon: "⚠",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/10 bg-[#0b141d] p-5 transition hover:border-cyan-400/30"
                >
                  <div className="flex items-start justify-between">
                    <p className="text-xs text-slate-400">
                      {item.label}
                    </p>

                    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/20 bg-cyan-400/5 text-lg text-cyan-300">
                      {item.icon}
                    </span>
                  </div>

                  <p className="mt-4 text-2xl font-bold tracking-tight text-white md:text-3xl">
                    {item.value}
                  </p>

                  <p className="mt-2 text-[11px] text-slate-500">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* INDIA GIS COMMAND MAP */}

          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b141d]">
            <div className="flex flex-col justify-between gap-4 border-b border-white/10 p-5 md:flex-row md:items-center">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-cyan-400">
                  GEOSPATIAL OPERATIONS
                </p>

                <h2 className="mt-2 text-xl font-semibold text-white">
                  India GIS Command Map
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Interactive overview of India's district geography.
                </p>
              </div>

              <Link
                to="/gis"
                className="w-fit rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-4 py-2.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-400/20"
              >
                OPEN FULL GIS WORKSPACE →
              </Link>
            </div>

            <div className="relative h-[360px] w-full sm:h-[440px] lg:h-[540px]">

              <MapContainer
                center={[22.5, 82]}
                zoom={4}
                minZoom={4}
                maxZoom={12}
                maxBounds={INDIA_BOUNDS}
                maxBoundsViscosity={1}
                scrollWheelZoom={true}
                className="anvaya-india-map h-full w-full"
              >
                {/* OPENSTREETMAP BACKGROUND */}

                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* INDIA DISTRICT BOUNDARIES */}

                {districts && (
                  <>
                    <IndiaMapBounds districts={districts} />

                    <GeoJSON
                      key="anvaya-dashboard-districts"
                      data={
                        districts as unknown as GeoJSON.GeoJsonObject
                      }
                      style={() => ({
                        color: "#38bdf8",
                        weight: 0.8,
                        opacity: 0.75,
                        fillColor: "#0e7490",
                        fillOpacity: 0.08,
                      })}
                      onEachFeature={(feature, layer) => {
                        const district =
                          feature.properties?.district || "District";

                        layer.bindTooltip(String(district), {
                          sticky: true,
                          direction: "auto",
                        });

                        layer.on({
                          mouseover: () => {
                            if ("setStyle" in layer) {
                              layer.setStyle({
                                weight: 2,
                                color: "#67e8f9",
                                fillOpacity: 0.2,
                              });
                            }
                          },

                          mouseout: () => {
                            if ("setStyle" in layer) {
                              layer.setStyle({
                                weight: 0.8,
                                color: "#38bdf8",
                                fillOpacity: 0.08,
                              });
                            }
                          },
                        });
                      }}
                    />

                    {/* STATE LABELS */}

                    <IndiaStateLabels districts={districts} />
                  </>
                )}
              </MapContainer>

              {/* LOADING STATUS */}

              {mapLoading && (
                <div className="absolute left-4 top-4 z-[1000] rounded-lg border border-cyan-400/20 bg-slate-950/95 px-4 py-3 text-xs text-cyan-300">
                  Loading India district geography...
                </div>
              )}

              {/* MAP ERROR */}

              {mapError && (
                <div className="absolute left-4 top-4 z-[1000] rounded-lg border border-red-400/20 bg-slate-950/95 px-4 py-3 text-xs text-red-300">
                  {mapError}
                </div>
              )}

              {/* LOADED DISTRICT COUNT */}

              {districts && (
                <div className="absolute bottom-4 left-4 z-[1000] rounded-lg border border-white/10 bg-slate-950/90 px-3 py-2">
                  <p className="text-[10px] font-semibold text-white">
                    DISTRICT LAYER
                  </p>

                  <p className="mt-1 text-xs text-cyan-300">
                    {districts.features.length.toLocaleString("en-IN")} features loaded
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-3">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm border border-sky-400 bg-sky-400/20" />

                  <span className="text-[10px] text-slate-400">
                    District boundaries
                  </span>
                </div>

                <span className="text-[10px] text-slate-500">
                  {districts
                    ? `${districts.features.length.toLocaleString("en-IN")} district features`
                    : "District layer loading"}
                </span>
              </div>

              <span className="text-[10px] text-slate-500">
                OpenStreetMap · ANVAYA PostGIS
              </span>
            </div>
          </section>

          {/* DATASET COVERAGE AND SERVICE HEALTH */}

          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">

            <div className="rounded-xl border border-white/10 bg-[#0b141d] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Dataset Coverage
                  </h2>

                  <p className="mt-1 text-xs text-slate-400">
                    Actual data availability and limitations
                  </p>
                </div>

                <span className="text-lg text-cyan-300">▦</span>
              </div>

              <div className="mt-5 space-y-4">

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-slate-200">
                      District reference geography
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      District records loaded from PostGIS
                    </p>
                  </div>

                  <span className={`text-xs font-medium ${
                    districts ? "text-emerald-300" : "text-yellow-300"
                  }`}>
                    {districts ? "AVAILABLE" : "CHECKING"}
                  </span>
                </div>

                <div className="h-px bg-white/5" />

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-slate-200">
                      Road network
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Imported North-Eastern Zone road dataset
                    </p>
                  </div>

                  <span className="text-xs font-medium text-yellow-300">
                    PARTIAL
                  </span>
                </div>

                <div className="h-px bg-white/5" />

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-slate-200">
                      Road risk information
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      No road records currently contain risk levels
                    </p>
                  </div>

                  <span className="text-xs font-medium text-slate-400">
                    NOT AVAILABLE
                  </span>
                </div>

              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0b141d] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Platform Service Health
                  </h2>

                  <p className="mt-1 text-xs text-slate-400">
                    Connection status from this dashboard
                  </p>
                </div>

                <span className="text-lg text-cyan-300">⌘</span>
              </div>

              <div className="mt-5 space-y-4">

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-200">
                      Statistics API
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Overview endpoint
                    </p>
                  </div>

                  <span className={`text-xs font-medium ${
                    stats
                      ? "text-emerald-300"
                      : statsLoading
                        ? "text-yellow-300"
                        : "text-red-300"
                  }`}>
                    {statsLoading
                      ? "CONNECTING"
                      : stats
                        ? "CONNECTED"
                        : "FAILED"}
                  </span>
                </div>

                <div className="h-px bg-white/5" />

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-200">
                      District GIS API
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      District geometry endpoint
                    </p>
                  </div>

                  <span className={`text-xs font-medium ${
                    districts
                      ? "text-emerald-300"
                      : mapLoading
                        ? "text-yellow-300"
                        : "text-red-300"
                  }`}>
                    {mapLoading
                      ? "CONNECTING"
                      : districts
                        ? "CONNECTED"
                        : "FAILED"}
                  </span>
                </div>

                <div className="h-px bg-white/5" />

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-200">
                      Road risk service
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Risk data coverage
                    </p>
                  </div>

                  <span className="text-xs font-medium text-slate-400">
                    NO RISK DATA
                  </span>
                </div>

              </div>
            </div>
          </section>

          {/* INTELLIGENCE MODULES */}

          <section>
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-cyan-400">
                  ANVAYA PLATFORM
                </p>

                <h2 className="mt-2 text-xl font-semibold text-white">
                  Intelligence Modules
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Fourteen integrated capabilities in the platform architecture.
                </p>
              </div>

              <span className="text-xs text-slate-500">
                {activeModules} accessible · {modules.length - activeModules} under development
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {modules.map((module) => {
                const isActive = module.status === "ACTIVE";

                const content = (
                  <div
                    className={`h-full rounded-xl border bg-[#0b141d] p-5 transition ${
                      isActive
                        ? "border-cyan-400/20 hover:border-cyan-400/50 hover:bg-[#101d28]"
                        : "border-white/10"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold tracking-widest text-slate-500">
                        MODULE {module.number}
                      </span>

                      <span className="text-2xl text-cyan-300">
                        {module.icon}
                      </span>
                    </div>

                    <h3 className="mt-4 text-sm font-semibold text-white">
                      {module.name}
                    </h3>

                    <p className="mt-2 min-h-[40px] text-xs leading-5 text-slate-400">
                      {module.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[9px] font-semibold tracking-wide ${
                          isActive
                            ? "border border-emerald-400/20 bg-emerald-400/5 text-emerald-300"
                            : "border border-white/10 bg-white/5 text-slate-400"
                        }`}
                      >
                        {module.status}
                      </span>

                      {module.route && (
                        <span className="text-[10px] font-semibold text-cyan-300">
                          OPEN →
                        </span>
                      )}
                    </div>
                  </div>
                );

                return module.route ? (
                  <Link
                    key={module.number}
                    to={module.route}
                    className="block h-full"
                  >
                    {content}
                  </Link>
                ) : (
                  <div key={module.number} className="h-full">
                    {content}
                  </div>
                );
              })}
            </div>
          </section>

          {/* FOOTER */}

          <footer className="border-t border-white/10 pt-5">
            <div className="flex flex-col justify-between gap-2 text-[10px] text-slate-500 sm:flex-row">
              <p>
                ANVAYA · National Logistics Intelligence Platform
              </p>

              <p>
                Geographic coverage and service status reflect currently
                connected datasets.
              </p>
            </div>
          </footer>

        </div>
      </main>
    </div>
  );
}

export default Dashboard;
