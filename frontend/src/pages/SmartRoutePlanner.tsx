
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  GeoJSON,
  CircleMarker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";

import {
  getStates,
  getDistricts,
  getCities,
  type IndiaState,
  type IndiaDistrict,
  type IndiaCity,
} from "../services/indiaLocations";

const API_URL = "http://127.0.0.1:8000";

type Point = {
  lat: number;
  lon: number;
};

type RouteResult = {
  distance_km: number;
  estimated_time_minutes: number;
  geometry: any;
};

type Side = "source" | "destination";
type SelectionMode = Side | null;

function MapController({ center }: { center: [number, number] }) {
  const map = useMap();

  useEffect(() => {
    map.setView(center, 13);
  }, [center, map]);

  return null;
}

function MapClickHandler({
  mode,
  onSelect,
}: {
  mode: SelectionMode;
  onSelect: (point: Point) => void;
}) {
  useMapEvents({
    click(event) {
      if (mode) {
        onSelect({
          lat: event.latlng.lat,
          lon: event.latlng.lng,
        });
      }
    },
  });

  return null;
}

function RouteLayer({ data }: { data: any }) {
  const map = useMap();

  useEffect(() => {
    if (!data) return;

    const layer = L.geoJSON(data);
    const bounds = layer.getBounds();

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [data, map]);

  return data ? (
    <GeoJSON
      key={JSON.stringify(data)}
      data={data}
      style={{
        color: "#06b6d4",
        weight: 6,
        opacity: 0.95,
      }}
    />
  ) : null;
}

async function findCityOnMap(city: IndiaCity): Promise<Point> {
  const query = [
    city.name,
    city.districtName,
    city.stateName,
    "India",
  ]
    .filter(Boolean)
    .join(", ");

  const url = new URL(
    "https://nominatim.openstreetmap.org/search"
  );

  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");
  url.searchParams.set("q", query);

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("Unable to find this city on the map.");
  }

  const results = await response.json();

  if (!results.length) {
    throw new Error("City coordinates were not found.");
  }

  return {
    lat: Number(results[0].lat),
    lon: Number(results[0].lon),
  };
}

export default function SmartRoutePlanner() {
  const [states, setStates] = useState<IndiaState[]>([]);
  const [districts, setDistricts] = useState<IndiaDistrict[]>([]);
  const [cities, setCities] = useState<IndiaCity[]>([]);

  const [sourceState, setSourceState] = useState("");
  const [sourceDistrict, setSourceDistrict] = useState("");
  const [sourceCity, setSourceCity] = useState("");

  const [destinationState, setDestinationState] = useState("");
  const [destinationDistrict, setDestinationDistrict] = useState("");
  const [destinationCity, setDestinationCity] = useState("");

  const [sourcePoint, setSourcePoint] = useState<Point | null>(null);
  const [destinationPoint, setDestinationPoint] = useState<Point | null>(null);

  const [sourceCenter, setSourceCenter] = useState<Point | null>(null);
  const [destinationCenter, setDestinationCenter] = useState<Point | null>(null);

  const [selectionMode, setSelectionMode] =
    useState<SelectionMode>(null);

  const [loadingStates, setLoadingStates] = useState(true);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [findingCity, setFindingCity] = useState(false);
  const [loadingRoute, setLoadingRoute] = useState(false);

  const [error, setError] = useState("");
  const [route, setRoute] = useState<RouteResult | null>(null);

  // Keep public geocoding requests at least one second apart.
  const lastGeocodeTime = useRef(0);

  useEffect(() => {
    getStates()
      .then(setStates)
      .catch(() => setError("Unable to load Indian states. Please refresh."))
      .finally(() => setLoadingStates(false));
  }, []);

  const loadDistricts = async (stateCode: string) => {
    setLoadingDistricts(true);
    setDistricts([]);
    setCities([]);

    try {
      const result = await getDistricts(stateCode);
      setDistricts(result);
    } catch {
      setError("Unable to load districts. Please try again.");
    } finally {
      setLoadingDistricts(false);
    }
  };

  const loadCities = async (districtCode: string) => {
    setLoadingCities(true);
    setCities([]);

    try {
      const result = await getCities(districtCode);
      setCities(result);
    } catch {
      setError("Unable to load cities. Please try again.");
    } finally {
      setLoadingCities(false);
    }
  };

  const locateCity = async (
    side: Side,
    cityCode: string,
    cityList: IndiaCity[]
  ) => {
    const selectedCity = cityList.find(
      (city) => city.code === cityCode
    );

    if (!selectedCity) return;

    setError("");
    setRoute(null);
    setFindingCity(true);

    try {
      const wait = Math.max(
        0,
        1100 - (Date.now() - lastGeocodeTime.current)
      );

      if (wait > 0) {
        await new Promise((resolve) => setTimeout(resolve, wait));
      }

      lastGeocodeTime.current = Date.now();

      const point = await findCityOnMap(selectedCity);

      if (side === "source") {
        setSourceCity(cityCode);
        setSourceCenter(point);
        setSourcePoint(null);
        setSelectionMode("source");
      } else {
        setDestinationCity(cityCode);
        setDestinationCenter(point);
        setDestinationPoint(null);
        setSelectionMode("destination");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to locate city."
      );
    } finally {
      setFindingCity(false);
    }
  };

  const handleMapSelect = (point: Point) => {
    if (selectionMode === "source") {
      setSourcePoint(point);
    }

    if (selectionMode === "destination") {
      setDestinationPoint(point);
    }

    setSelectionMode(null);
    setRoute(null);
    setError("");
  };

  const handlePlanRoute = async () => {
    setError("");
    setRoute(null);

    if (!sourcePoint || !destinationPoint) {
      setError("Please select both exact locations on the map.");
      return;
    }

    setLoadingRoute(true);

    try {
      const response = await fetch(`${API_URL}/api/routes/plan`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          source_lon: sourcePoint.lon,
          source_lat: sourcePoint.lat,
          destination_lon: destinationPoint.lon,
          destination_lat: destinationPoint.lat,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to calculate route."
        );
      }

      setRoute(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Route calculation failed."
      );
    } finally {
      setLoadingRoute(false);
    }
  };

  const selectedStateName = (code: string) =>
    states.find((item) => item.code === code)?.name || "";

  const selectedDistrictName = (code: string) =>
    districts.find((item) => item.code === code)?.name || "";

  const selectedCityName = (code: string) =>
    cities.find((item) => item.code === code)?.name || "";

  const mapCenter: [number, number] = [
    (selectionMode === "destination"
      ? destinationCenter?.lat
      : sourceCenter?.lat) ?? 23.5,
    (selectionMode === "destination"
      ? destinationCenter?.lon
      : sourceCenter?.lon) ?? 80,
  ];

  return (
    <div className="min-h-screen bg-[#05080d] text-white">
      <Sidebar />
      <Topbar />

      <main className="min-h-screen px-5 pb-12 pt-24 md:ml-64 md:px-8">
        <div className="mx-auto max-w-[1600px] space-y-7">

          <section>
            <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-cyan-400">
              ANVAYA / NETWORK INTELLIGENCE
            </p>

            <h1 className="mt-3 text-3xl font-bold">
              Smart Route Planner
            </h1>

            <p className="mt-3 text-sm text-slate-400">
              Select locations across India and plan transportation routes.
            </p>
          </section>

          <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">

            <div className="space-y-6 rounded-xl border border-white/10 bg-[#0b141d] p-6">

              <h2 className="text-sm font-semibold">
                Route Configuration
              </h2>

              {/* SOURCE */}
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-green-400">
                  Starting Location
                </p>

                <select
                  value={sourceState}
                  disabled={loadingStates}
                  onChange={(e) => {
                    const code = e.target.value;
                    setSourceState(code);
                    setSourceDistrict("");
                    setSourceCity("");
                    setSourcePoint(null);
                    setSourceCenter(null);
                    setSelectionMode(null);
                    setRoute(null);
                    setError("");
                    if (code) loadDistricts(code);
                  }}
                  className="w-full rounded-lg border border-white/10 bg-[#05080d] px-3 py-3 text-sm"
                >
                  <option value="">
                    {loadingStates ? "Loading states..." : "Select State / UT"}
                  </option>
                  {states.map((state) => (
                    <option key={state.code} value={state.code}>
                      {state.name}
                    </option>
                  ))}
                </select>

                <select
                  value={sourceDistrict}
                  disabled={!sourceState || loadingDistricts}
                  onChange={(e) => {
                    const code = e.target.value;
                    setSourceDistrict(code);
                    setSourceCity("");
                    setSourcePoint(null);
                    setSourceCenter(null);
                    setRoute(null);
                    setError("");
                    if (code) loadCities(code);
                  }}
                  className="w-full rounded-lg border border-white/10 bg-[#05080d] px-3 py-3 text-sm disabled:opacity-40"
                >
                  <option value="">
                    {loadingDistricts ? "Loading districts..." : "Select District"}
                  </option>
                  {districts.map((district) => (
                    <option key={district.code} value={district.code}>
                      {district.name}
                    </option>
                  ))}
                </select>

                <select
                  value={sourceCity}
                  disabled={!sourceDistrict || loadingCities || findingCity}
                  onChange={(e) =>
                    locateCity("source", e.target.value, cities)
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#05080d] px-3 py-3 text-sm disabled:opacity-40"
                >
                  <option value="">
                    {loadingCities
                      ? "Loading cities..."
                      : findingCity
                        ? "Finding location..."
                        : "Select City / Town"}
                  </option>
                  {cities.map((city) => (
                    <option key={city.code} value={city.code}>
                      {city.name} {city.type ? `(${city.type})` : ""}
                    </option>
                  ))}
                </select>

                {sourceCenter && (
                  <button
                    onClick={() => setSelectionMode("source")}
                    className="w-full rounded-lg border border-green-400/30 px-3 py-2 text-xs font-semibold text-green-300 hover:bg-green-400/10"
                  >
                    {sourcePoint ? "Change Pickup Point" : "Click Map to Set Pickup Point"}
                  </button>
                )}

                {sourcePoint && (
                  <p className="text-xs text-green-400">
                    Pickup point selected: {sourcePoint.lat.toFixed(5)}, {sourcePoint.lon.toFixed(5)}
                  </p>
                )}
              </div>

              <div className="border-t border-white/10" />

              {/* DESTINATION */}
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-orange-400">
                  Destination
                </p>

                <select
                  value={destinationState}
                  disabled={loadingStates}
                  onChange={(e) => {
                    const code = e.target.value;
                    setDestinationState(code);
                    setDestinationDistrict("");
                    setDestinationCity("");
                    setDestinationPoint(null);
                    setDestinationCenter(null);
                    setRoute(null);
                    setError("");
                    if (code) loadDistricts(code);
                  }}
                  className="w-full rounded-lg border border-white/10 bg-[#05080d] px-3 py-3 text-sm"
                >
                  <option value="">Select State / UT</option>
                  {states.map((state) => (
                    <option key={state.code} value={state.code}>
                      {state.name}
                    </option>
                  ))}
                </select>

                <select
                  value={destinationDistrict}
                  disabled={!destinationState || loadingDistricts}
                  onChange={(e) => {
                    const code = e.target.value;
                    setDestinationDistrict(code);
                    setDestinationCity("");
                    setDestinationPoint(null);
                    setDestinationCenter(null);
                    setRoute(null);
                    setError("");
                    if (code) loadCities(code);
                  }}
                  className="w-full rounded-lg border border-white/10 bg-[#05080d] px-3 py-3 text-sm disabled:opacity-40"
                >
                  <option value="">Select District</option>
                  {districts.map((district) => (
                    <option key={district.code} value={district.code}>
                      {district.name}
                    </option>
                  ))}
                </select>

                <select
                  value={destinationCity}
                  disabled={!destinationDistrict || loadingCities || findingCity}
                  onChange={(e) =>
                    locateCity("destination", e.target.value, cities)
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#05080d] px-3 py-3 text-sm disabled:opacity-40"
                >
                  <option value="">Select City / Town</option>
                  {cities.map((city) => (
                    <option key={city.code} value={city.code}>
                      {city.name} {city.type ? `(${city.type})` : ""}
                    </option>
                  ))}
                </select>

                {destinationCenter && (
                  <button
                    onClick={() => setSelectionMode("destination")}
                    className="w-full rounded-lg border border-orange-400/30 px-3 py-2 text-xs font-semibold text-orange-300 hover:bg-orange-400/10"
                  >
                    {destinationPoint ? "Change Drop Point" : "Click Map to Set Drop Point"}
                  </button>
                )}

                {destinationPoint && (
                  <p className="text-xs text-orange-400">
                    Drop point selected: {destinationPoint.lat.toFixed(5)}, {destinationPoint.lon.toFixed(5)}
                  </p>
                )}
              </div>

              <button
                onClick={handlePlanRoute}
                disabled={loadingRoute || !sourcePoint || !destinationPoint}
                className="w-full rounded-lg bg-cyan-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loadingRoute ? "Calculating Route..." : "Calculate Route →"}
              </button>

              {error && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              {route && (
                <div className="space-y-3 rounded-lg border border-cyan-400/20 bg-cyan-400/5 p-4">
                  <p className="text-xs font-bold uppercase text-cyan-400">
                    Route Successfully Calculated
                  </p>
                  <div>
                    <p className="text-xs text-slate-400">Total Distance</p>
                    <p className="text-2xl font-bold">{route.distance_km} km</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Estimated Travel Time</p>
                    <p className="text-lg font-semibold">
                      {route.estimated_time_minutes} minutes
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Illustrative estimate, not live traffic.
                    </p>
                  </div>
                </div>
              )}

              <p className="text-[10px] leading-relaxed text-slate-500">
                City and district data: LGD-derived location service.
                Map data © OpenStreetMap contributors.
              </p>
            </div>

            {/* MAP */}
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0b141d] lg:col-span-2">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <h2 className="text-sm font-semibold">
                  India Route Map
                </h2>
                <span className="text-[10px] font-bold uppercase text-cyan-400">
                  ANVAYA GIS
                </span>
              </div>

              <div className="relative h-[550px] w-full">
                <MapContainer
                  center={[23.5, 80]}
                  zoom={5}
                  scrollWheelZoom
                  className="h-full w-full"
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  <MapController center={mapCenter} />

                  <MapClickHandler
                    mode={selectionMode}
                    onSelect={handleMapSelect}
                  />

                  {sourcePoint && (
                    <CircleMarker
                      center={[sourcePoint.lat, sourcePoint.lon]}
                      radius={8}
                      pathOptions={{
                        color: "#22c55e",
                        fillColor: "#22c55e",
                        fillOpacity: 1,
                      }}
                    />
                  )}

                  {destinationPoint && (
                    <CircleMarker
                      center={[destinationPoint.lat, destinationPoint.lon]}
                      radius={8}
                      pathOptions={{
                        color: "#f97316",
                        fillColor: "#f97316",
                        fillOpacity: 1,
                      }}
                    />
                  )}

                  {route && <RouteLayer data={route.geometry} />}
                </MapContainer>

                {selectionMode && (
                  <div className="pointer-events-none absolute left-1/2 top-4 z-[1000] -translate-x-1/2 rounded-lg border border-cyan-400/30 bg-[#05080d]/95 px-4 py-3 text-center text-xs font-semibold text-cyan-300 shadow-lg">
                    Click the map to select your{" "}
                    {selectionMode === "source" ? "pickup" : "drop"} point.
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-5 border-t border-white/10 px-5 py-3 text-xs text-slate-400">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
                  Pickup
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                  Drop
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
                  Route
                </span>
              </div>
            </div>

          </section>
        </div>
      </main>
    </div>
  );
}
