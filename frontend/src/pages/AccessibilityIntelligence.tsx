
import { useCallback, useEffect, useMemo, useState } from "react";

const API = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

type District = {
  district_id: number;
  district_name: string;
  state_name: string;
  road_count: number;
  named_road_count: number;
  hub_count: number;
  coverage_status: string;
  latitude: number;
  longitude: number;
};

type ApiResponse = {
  total_districts_returned: number;
  accessibility_data: District[];
  data_note?: string;
};

const cardClass =
  "rounded-xl border border-cyan-400/15 bg-[#0b141d] p-5";

const inputClass =
  "w-full rounded-lg border border-slate-700 bg-[#08111b] px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400";

function StatCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string | number;
  detail: string;
}) {
  return (
    <div className={cardClass}>
      <p className="text-xs font-medium tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-3 text-3xl font-bold text-white">
        {value.toLocaleString()}
      </p>
      <p className="mt-2 text-xs text-slate-500">{detail}</p>
    </div>
  );
}

function CoverageBadge({ status }: { status: string }) {
  const style =
    status === "ROAD AND HUB COVERAGE"
      ? "bg-emerald-400/10 text-emerald-300"
      : status === "LIMITED HUB ACCESS"
      ? "bg-amber-400/10 text-amber-300"
      : "bg-red-400/10 text-red-300";

  return (
    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${style}`}>
      {status}
    </span>
  );
}

export default function AccessibilityIntelligence() {
  const [districts, setDistricts] = useState<District[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedState, setSelectedState] = useState("ALL");
  const [selectedCoverage, setSelectedCoverage] = useState("ALL");
  const [selectedDistrict, setSelectedDistrict] =
    useState<District | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/api/accessibility/districts?limit=1000`
      );

      if (!response.ok) {
        throw new Error(`API request failed (${response.status})`);
      }

      const data: ApiResponse = await response.json();

      if (!Array.isArray(data.accessibility_data)) {
        throw new Error("Unexpected accessibility API response.");
      }

      setDistricts(data.accessibility_data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load accessibility information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const states = useMemo(
    () =>
      [...new Set(districts.map((d) => d.state_name).filter(Boolean))].sort(),
    [districts]
  );

  const stats = useMemo(() => {
    const roadCovered = districts.filter((d) => d.road_count > 0).length;
    const hubCovered = districts.filter((d) => d.hub_count > 0).length;
    const noRoad = districts.filter((d) => d.road_count === 0).length;

    return {
      total: districts.length,
      roadCovered,
      hubCovered,
      noRoad,
      totalRoads: districts.reduce((sum, d) => sum + d.road_count, 0),
      totalNamedRoads: districts.reduce(
        (sum, d) => sum + d.named_road_count,
        0
      ),
      totalHubs: districts.reduce((sum, d) => sum + d.hub_count, 0),
      roadCoveragePercentage:
        districts.length > 0
          ? (roadCovered / districts.length) * 100
          : 0,
    };
  }, [districts]);

  const filteredDistricts = useMemo(() => {
    return districts.filter((district) => {
      const matchesSearch = (
        district.district_name +
        " " +
        district.state_name
      )
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesState =
        selectedState === "ALL" ||
        district.state_name === selectedState;

      const matchesCoverage =
        selectedCoverage === "ALL" ||
        district.coverage_status === selectedCoverage;

      return matchesSearch && matchesState && matchesCoverage;
    });
  }, [districts, search, selectedState, selectedCoverage]);

  const topRoadDistricts = useMemo(
    () =>
      [...districts]
        .filter((d) => d.road_count > 0)
        .sort((a, b) => b.road_count - a.road_count)
        .slice(0, 5),
    [districts]
  );

  return (
    <div className="mx-auto max-w-[1600px] space-y-7 text-white">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-cyan-400">
            ANVAYA / MODULE 06
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">
            Accessibility Intelligence
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Analyze district-level road coverage and registered logistics
            hub presence across the available geographic dataset.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="rounded-lg border border-cyan-400/30 px-4 py-2.5 text-sm font-semibold text-cyan-300 hover:bg-cyan-400/10 disabled:opacity-50"
        >
          {loading ? "Loading..." : "↻ Refresh Data"}
        </button>
      </section>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="DISTRICTS ANALYZED"
          value={stats.total}
          detail="District records returned by API"
        />
        <StatCard
          label="DISTRICTS WITH ROAD DATA"
          value={stats.roadCovered}
          detail="At least one intersecting road"
        />
        <StatCard
          label="DISTRICTS WITH HUBS"
          value={stats.hubCovered}
          detail="At least one registered hub"
        />
        <StatCard
          label="TOTAL ROAD SEGMENTS"
          value={stats.totalRoads}
          detail="Geographic intersection count"
        />
      </section>

      {/* Coverage overview */}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Road Data Coverage</h2>
            <span className="text-xl font-bold text-cyan-300">
              {stats.roadCoveragePercentage.toFixed(1)}%
            </span>
          </div>

          <p className="mt-2 text-xs text-slate-400">
            Percentage of returned districts containing at least one road
            geometry in the current dataset.
          </p>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-cyan-400 transition-all"
              style={{ width: `${stats.roadCoveragePercentage}%` }}
            />
          </div>

          <div className="mt-3 flex justify-between text-xs text-slate-500">
            <span>{stats.roadCovered} districts with road data</span>
            <span>{stats.noRoad} without road data</span>
          </div>
        </div>

        <div className={cardClass}>
          <h2 className="font-semibold">Infrastructure Indicators</h2>

          <div className="mt-5 space-y-5">
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Named road segments</span>
                <span className="font-semibold text-white">
                  {stats.totalNamedRoads.toLocaleString()}
                </span>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-slate-700">
                <div
                  className="h-full rounded-full bg-blue-400"
                  style={{
                    width: `${
                      stats.totalRoads > 0
                        ? (stats.totalNamedRoads / stats.totalRoads) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Registered logistics hubs</span>
                <span className="font-semibold text-white">
                  {stats.totalHubs.toLocaleString()}
                </span>
              </div>
              <p className="mt-1 text-[10px] text-slate-500">
                Hub records counted through district-location intersections
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Top districts */}
      <section className={cardClass}>
        <div className="mb-5">
          <h2 className="font-semibold">Top Districts by Road Count</h2>
          <p className="mt-1 text-xs text-slate-400">
            Five districts with the highest number of intersecting road records.
          </p>
        </div>

        {loading ? (
          <p className="text-sm text-slate-400">Loading analysis...</p>
        ) : topRoadDistricts.length === 0 ? (
          <p className="text-sm text-slate-400">No road records available.</p>
        ) : (
          <div className="space-y-4">
            {topRoadDistricts.map((district, index) => {
              const maximum = topRoadDistricts[0].road_count;
              const percentage =
                maximum > 0 ? (district.road_count / maximum) * 100 : 0;

              return (
                <div key={district.district_id}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="mr-2 text-xs text-cyan-400">
                        #{index + 1}
                      </span>
                      <span className="text-sm font-medium">
                        {district.district_name}
                      </span>
                      <span className="ml-2 text-xs text-slate-500">
                        {district.state_name}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-white">
                      {district.road_count.toLocaleString()}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-700">
                    <div
                      className="h-full rounded-full bg-cyan-400"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* District explorer */}
      <section className={cardClass}>
        <div className="mb-5">
          <h2 className="text-lg font-semibold">District Accessibility Explorer</h2>
          <p className="mt-1 text-xs text-slate-400">
            Search and compare the available district-level indicators.
          </p>
        </div>

        <div className="mb-5 grid gap-3 md:grid-cols-3">
          <input
            className={inputClass}
            placeholder="Search district or state..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className={inputClass}
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
          >
            <option value="ALL">All States</option>
            {states.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>

          <select
            className={inputClass}
            value={selectedCoverage}
            onChange={(e) => setSelectedCoverage(e.target.value)}
          >
            <option value="ALL">All Coverage Statuses</option>
            <option value="ROAD AND HUB COVERAGE">
              Road and Hub Coverage
            </option>
            <option value="LIMITED HUB ACCESS">
              Limited Hub Access
            </option>
            <option value="NO ROAD DATA">No Road Data</option>
          </select>
        </div>

        <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
          <span>{filteredDistricts.length} districts found</span>
          <span>Showing up to 774 records</span>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-400">
            Loading district data...
          </p>
        ) : filteredDistricts.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">
            No matching districts found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-700 text-[10px] uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-4">District</th>
                  <th className="px-3 py-4">State</th>
                  <th className="px-3 py-4">Roads</th>
                  <th className="px-3 py-4">Named Roads</th>
                  <th className="px-3 py-4">Hubs</th>
                  <th className="px-3 py-4">Coverage</th>
                  <th className="px-3 py-4">Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredDistricts.map((district) => (
                  <tr
                    key={district.district_id}
                    className="border-b border-slate-800/80 hover:bg-white/[0.02]"
                  >
                    <td className="px-3 py-4 font-medium text-white">
                      {district.district_name}
                    </td>
                    <td className="px-3 py-4 text-slate-400">
                      {district.state_name}
                    </td>
                    <td className="px-3 py-4 text-slate-300">
                      {district.road_count.toLocaleString()}
                    </td>
                    <td className="px-3 py-4 text-slate-300">
                      {district.named_road_count.toLocaleString()}
                    </td>
                    <td className="px-3 py-4 text-slate-300">
                      {district.hub_count}
                    </td>
                    <td className="px-3 py-4">
                      <CoverageBadge status={district.coverage_status} />
                    </td>
                    <td className="px-3 py-4">
                      <button
                        onClick={() => setSelectedDistrict(district)}
                        className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* District detail panel */}
      {selectedDistrict && (
        <section className={cardClass}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">
                DISTRICT DETAILS
              </p>
              <h2 className="mt-2 text-xl font-bold">
                {selectedDistrict.district_name}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {selectedDistrict.state_name}
              </p>
            </div>

            <button
              onClick={() => setSelectedDistrict(null)}
              className="text-xl text-slate-400 hover:text-white"
              aria-label="Close district details"
            >
              ×
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="ROAD SEGMENTS"
              value={selectedDistrict.road_count}
              detail="Intersecting road records"
            />
            <StatCard
              label="NAMED ROADS"
              value={selectedDistrict.named_road_count}
              detail="Roads with a name"
            />
            <StatCard
              label="REGISTERED HUBS"
              value={selectedDistrict.hub_count}
              detail="Intersecting hub records"
            />
            <div className={cardClass}>
              <p className="text-xs text-slate-400">COVERAGE STATUS</p>
              <div className="mt-4">
                <CoverageBadge status={selectedDistrict.coverage_status} />
              </div>
              <p className="mt-3 text-[10px] text-slate-500">
                Geographic coverage indicator
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-slate-700 bg-[#08111b] p-4">
            <p className="text-xs font-semibold text-slate-300">
              Representative district coordinates
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Latitude: {Number(selectedDistrict.latitude).toFixed(6)}
              {"  "} | {"  "}
              Longitude: {Number(selectedDistrict.longitude).toFixed(6)}
            </p>
            <p className="mt-2 text-[10px] text-slate-500">
              These coordinates represent a point inside the district
              boundary, not necessarily its city centre or a logistics facility.
            </p>
          </div>
        </section>
      )}

      {/* Data disclaimer */}
      <div className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-4">
        <p className="text-xs font-semibold text-amber-300">
          Data coverage and interpretation
        </p>
        <p className="mt-2 text-xs leading-5 text-slate-400">
          Road counts represent road geometries intersecting district
          boundaries. The road dataset currently covers the Northeast region,
          while the district master covers India. A district with zero road
          records means no road geometry was found in the available dataset,
          not that the district has no roads. Hub records are registered
          platform records and may include demonstration data. These indicators
          do not measure travel time, road quality or actual network
          accessibility.
        </p>
      </div>
    </div>
  );
}
