
import { useCallback, useEffect, useState } from "react";
import {
  GeoJSON,
  MapContainer,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import type { LatLngBounds } from "leaflet";

import IndiaStateLabels, {
  INDIA_BOUNDS,
} from "../components/maps/IndiaStateLabels";

import type {
  RoadFeatureCollection,
  DistrictFeatureCollection,
} from "../api/gis";

import {
  getRoadMap,
  getDistrictMap,
} from "../api/gis";

import { getOverviewStats } from "../api/overview";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";

import "leaflet/dist/leaflet.css";

function MapBoundsWatcher({
  onBoundsChange,
}: {
  onBoundsChange: (bounds: LatLngBounds) => void;
}) {
  const map = useMap();

  useEffect(() => {
    onBoundsChange(map.getBounds());
  }, [map, onBoundsChange]);

  useMapEvents({
    moveend() {
      onBoundsChange(map.getBounds());
    },
  });

  return null;
}

function FitIndiaBounds({
  districts,
}: {
  districts: DistrictFeatureCollection;
}) {
  const map = useMap();

  useEffect(() => {
    if (!districts.features.length) return;

    const districtLayer = L.geoJSON(
      districts as GeoJSON.GeoJsonObject
    );

    const bounds = districtLayer.getBounds();

    if (bounds.isValid()) {
      map.fitBounds(bounds, {
        padding: [15, 15],
        maxZoom: 5,
      });
    }
  }, [districts, map]);

  return null;
}

function GISExplorer() {
  const [roadData, setRoadData] =
    useState<RoadFeatureCollection | null>(null);

  const [districtData, setDistrictData] =
    useState<DistrictFeatureCollection | null>(null);

  const [totalRoads, setTotalRoads] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [districtLoading, setDistrictLoading] = useState(true);
  const [error, setError] = useState("");
  const [districtError, setDistrictError] = useState("");
  const [roadCount, setRoadCount] = useState(0);

  useEffect(() => {
    getOverviewStats()
      .then((stats) => setTotalRoads(stats.total_roads))
      .catch(() => setTotalRoads(null));
  }, []);

  useEffect(() => {
    getDistrictMap()
      .then((data) => {
        setDistrictData(data);
        setDistrictError("");
      })
      .catch(() => {
        setDistrictError("Unable to load district boundaries.");
      })
      .finally(() => {
        setDistrictLoading(false);
      });
  }, []);

  const loadRoads = useCallback(async (bounds: LatLngBounds) => {
    setLoading(true);
    setError("");

    try {
      const data = await getRoadMap({
        min_lon: bounds.getWest(),
        min_lat: bounds.getSouth(),
        max_lon: bounds.getEast(),
        max_lat: bounds.getNorth(),
      });

      setRoadData(data);
      setRoadCount(data.features.length);
    } catch {
      setError("Unable to load road geometry from the GIS API.");
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#05080d] text-white">
      <Sidebar />
      <Topbar />

      <main className="min-h-screen px-5 pb-8 pt-24 md:ml-64 md:px-7">
        <div className="mx-auto max-w-[1400px] space-y-5">

          <section>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-cyan-400">
              ANVAYA / GIS EXPLORER
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white md:text-3xl">
              India GIS Explorer
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
              Explore India's district boundaries and available road
              networks through an interactive geographic information map.
              Road geometry currently covers the imported North-Eastern
              Zone dataset.
            </p>
          </section>

          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">

            <div className="rounded-xl border border-white/10 bg-[#0b141d] px-4 py-3">
              <p className="text-xs text-slate-400">
                Road Records in Database
              </p>

              <p className="mt-2 text-2xl font-bold text-white">
                {totalRoads === null
                  ? "—"
                  : totalRoads.toLocaleString("en-IN")}
              </p>

              <p className="mt-1 text-[11px] text-slate-500">
                Database-wide count
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0b141d] px-4 py-3">
              <p className="text-xs text-slate-400">
                District Boundaries
              </p>

              <p className="mt-2 text-2xl font-bold text-cyan-300">
                {districtData
                  ? districtData.features.length.toLocaleString("en-IN")
                  : "—"}
              </p>

              <p className="mt-1 text-[11px] text-slate-500">
                Loaded from PostGIS
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0b141d] px-4 py-3">
              <p className="text-xs text-slate-400">
                Roads in Current View
              </p>

              <p className="mt-2 text-2xl font-bold text-cyan-300">
                {roadCount.toLocaleString("en-IN")}
              </p>

              <p className="mt-1 text-[11px] text-slate-500">
                Maximum 2,000 features per request
              </p>
            </div>

          </section>

          <section className="overflow-hidden rounded-xl border border-white/10 bg-[#0b141d]">

            <div className="flex flex-col justify-between gap-2 border-b border-white/10 px-4 py-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-semibold text-white">
                  India District & Road Network
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Explore district boundaries, zoom, and pan around India.
                </p>
              </div>

              <span className="w-fit rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-[10px] font-medium text-cyan-300">
                OPENSTREETMAP
                </span>
            </div>

            {error && (
              <div className="border-b border-red-500/20 bg-red-500/5 px-4 py-3 text-xs text-red-400">
                {error}
              </div>
            )}

            {districtError && (
              <div className="border-b border-red-500/20 bg-red-500/5 px-4 py-3 text-xs text-red-400">
                {districtError}
              </div>
            )}

            <div className="relative h-[320px] w-full sm:h-[380px] lg:h-[400px]">

            <MapContainer
                center={[22.5, 82]}
                zoom={4}
                minZoom={4}
                maxZoom={12}
                maxBounds={INDIA_BOUNDS}
                maxBoundsViscosity={1}
                scrollWheelZoom={true}
                className="h-full w-full"
            >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {districtData && (
                  <>
                    <FitIndiaBounds districts={districtData} />

                    <GeoJSON
                      key="india-district-boundaries"
                      data={districtData as GeoJSON.GeoJsonObject}
                      style={() => ({
                        color: "#38bdf8",
                        weight: 0.8,
                        opacity: 0.75,
                        fillColor: "#0e7490",
                        fillOpacity: 0.08,
                      })}
                      onEachFeature={(feature, layer) => {
                        const districtName =
                          feature.properties?.district || "District";

                        layer.bindTooltip(
                          String(districtName),
                          {
                            sticky: true,
                            direction: "auto",
                          }
                        );
                      }}
                    />
                  </>
                )}

                <MapBoundsWatcher onBoundsChange={loadRoads} />

                {roadData && (
                  <GeoJSON
                    key="road-network"
                    data={roadData as GeoJSON.GeoJsonObject}
                    style={() => ({
                      color: "#22d3ee",
                      weight: 2,
                      opacity: 0.9,
                    })}
                  />
                )}
              </MapContainer>

              {(loading || districtLoading) && (
                <div className="absolute left-3 top-3 z-[1000] rounded-lg border border-cyan-400/20 bg-slate-950/90 px-3 py-2 text-[11px] text-cyan-300">
                  {districtLoading
                    ? "Loading India district boundaries..."
                    : "Loading road geometry..."}
                </div>
              )}

            </div>

            <div className="flex flex-wrap items-center gap-5 border-t border-white/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm border border-sky-400 bg-sky-400/30" />
                <span className="text-[10px] text-slate-400">
                  District boundaries
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="h-1 w-5 rounded bg-cyan-300" />
                <span className="text-[10px] text-slate-400">
                  Available road geometry
                </span>
              </div>

              <p className="text-[10px] leading-5 text-slate-500">
                Districts and roads are fetched from ANVAYA's PostGIS database.
                Road coverage is currently limited to the imported North-Eastern
                Zone dataset.
              </p>
            </div>

          </section>

        </div>
      </main>
    </div>
  );
}

export default GISExplorer;
