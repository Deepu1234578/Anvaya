
import { useCallback, useEffect, useMemo, useState } from "react";

const API = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

type Hub = {
  id: number;
  hub_code: string;
  name: string;
  hub_type: string;
  location_id: number;
  location_name?: string;
  district_id?: number;
  latitude?: number;
  longitude?: number;
  capacity_tons: number;
  utilized_capacity_tons: number;
  available_capacity_tons?: number;
  utilization_percentage?: number;
  operational_status: "ACTIVE" | "MAINTENANCE" | "INACTIVE";
  contact_person?: string;
  contact_phone?: string;
};

const emptyForm = {
  name: "",
  hub_type: "WAREHOUSE",
  location_id: "317",
  capacity_tons: "",
  utilized_capacity_tons: "0",
  operational_status: "ACTIVE",
  contact_person: "",
  contact_phone: "",
};

const inputClass =
  "w-full rounded-lg border border-slate-700 bg-[#08111b] px-3 py-2.5 text-sm text-white outline-none transition focus:border-cyan-400";

const cardClass =
  "rounded-xl border border-cyan-400/15 bg-[#0b141d] p-5";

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
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-3 text-3xl font-bold text-white">{value}</p>
      <p className="mt-2 text-xs text-slate-500">{detail}</p>
    </div>
  );
}

export default function LogisticsHubs() {
  const [hubs, setHubs] = useState<Hub[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);

  const loadHubs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/api/logistics-hubs/`);
      if (!response.ok) {
        throw new Error(`Unable to load hubs (${response.status})`);
      }

      const data = await response.json();
      const records = Array.isArray(data)
        ? data
        : data.items ?? data.hubs ?? data.results ?? [];

      setHubs(records);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load logistics hubs."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHubs();
  }, [loadHubs]);

  const stats = useMemo(() => {
    const totalCapacity = hubs.reduce(
      (sum, hub) => sum + Number(hub.capacity_tons || 0),
      0
    );
    const utilized = hubs.reduce(
      (sum, hub) => sum + Number(hub.utilized_capacity_tons || 0),
      0
    );

    return {
      total: hubs.length,
      active: hubs.filter((h) => h.operational_status === "ACTIVE").length,
      maintenance: hubs.filter(
        (h) => h.operational_status === "MAINTENANCE"
      ).length,
      inactive: hubs.filter((h) => h.operational_status === "INACTIVE").length,
      totalCapacity,
      utilized,
    };
  }, [hubs]);

  const filteredHubs = useMemo(() => {
    return hubs.filter((hub) => {
      const matchesSearch = [
        hub.name,
        hub.hub_code,
        hub.hub_type,
        hub.location_name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        hub.operational_status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [hubs, search, statusFilter]);

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setShowForm(true);
  }

  function openEditForm(hub: Hub) {
    setEditingId(hub.id);
    setForm({
      name: hub.name,
      hub_type: hub.hub_type,
      location_id: String(hub.location_id),
      capacity_tons: String(hub.capacity_tons),
      utilized_capacity_tons: String(hub.utilized_capacity_tons),
      operational_status: hub.operational_status,
      contact_person: hub.contact_person || "",
      contact_phone: hub.contact_phone || "",
    });
    setMessage("");
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      ...form,
      location_id: Number(form.location_id),
      capacity_tons: Number(form.capacity_tons),
      utilized_capacity_tons: Number(form.utilized_capacity_tons),
      contact_person: form.contact_person || null,
      contact_phone: form.contact_phone || null,
    };

    try {
      const url = editingId
        ? `${API}/api/logistics-hubs/${editingId}`
        : `${API}/api/logistics-hubs/`;

      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const detail =
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || data);
        throw new Error(detail || `Request failed (${response.status})`);
      }

      setMessage(editingId ? "Hub updated successfully." : "Hub created successfully.");
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await loadHubs();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save hub."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteHub(id: number) {
    if (!window.confirm("Are you sure you want to delete this logistics hub?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API}/api/logistics-hubs/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || `Delete failed (${response.status})`);
      }

      setMessage("Hub deleted successfully.");
      await loadHubs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete hub.");
    }
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-7 text-white">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-cyan-400">
            ANVAYA / MODULE 05
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">
            Logistics Hubs
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Manage warehouses, distribution centres and transport facilities.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadHubs}
            className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:border-cyan-400 hover:text-cyan-300"
          >
            ↻ Refresh
          </button>
          <button
            onClick={openCreateForm}
            className="rounded-lg bg-cyan-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-300"
          >
            + Add Logistics Hub
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
          {message}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="TOTAL HUBS" value={stats.total} detail="Registered facilities" />
        <StatCard label="ACTIVE HUBS" value={stats.active} detail="Currently operational" />
        <StatCard label="MAINTENANCE" value={stats.maintenance} detail="Under maintenance" />
        <StatCard label="INACTIVE HUBS" value={stats.inactive} detail="Not operational" />
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className={cardClass}>
          <p className="text-xs text-slate-400">TOTAL STORAGE CAPACITY</p>
          <p className="mt-3 text-2xl font-bold">
            {stats.totalCapacity.toLocaleString()} <span className="text-sm font-normal text-slate-400">tons</span>
          </p>
          <p className="mt-2 text-xs text-slate-500">Combined registered hub capacity</p>
        </div>
        <div className={cardClass}>
          <p className="text-xs text-slate-400">UTILIZED CAPACITY</p>
          <p className="mt-3 text-2xl font-bold text-cyan-300">
            {stats.utilized.toLocaleString()} <span className="text-sm font-normal text-slate-400">tons</span>
          </p>
          <p className="mt-2 text-xs text-slate-500">
            {stats.totalCapacity > 0
              ? `${((stats.utilized / stats.totalCapacity) * 100).toFixed(1)}% of total capacity`
              : "No capacity registered"}
          </p>
        </div>
      </section>

      {showForm && (
        <section className={cardClass}>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">
                {editingId ? "Update Logistics Hub" : "Register New Hub"}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Enter the facility details below.
              </p>
            </div>
            <button
              onClick={() => setShowForm(false)}
              className="text-xl text-slate-400 hover:text-white"
              aria-label="Close form"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <label className="space-y-2 text-xs text-slate-400">
              Hub Name *
              <input
                className={inputClass}
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Guwahati Logistics Hub"
              />
            </label>

            <label className="space-y-2 text-xs text-slate-400">
              Hub Type *
              <select
                className={inputClass}
                value={form.hub_type}
                onChange={(e) => setForm({ ...form, hub_type: e.target.value })}
              >
                <option value="WAREHOUSE">Warehouse</option>
                <option value="DISTRIBUTION_CENTER">Distribution Center</option>
                <option value="TRANSPORT_TERMINAL">Transport Terminal</option>
                <option value="COLD_STORAGE">Cold Storage</option>
                <option value="COLLECTION_CENTER">Collection Center</option>
              </select>
            </label>

            <label className="space-y-2 text-xs text-slate-400">
              Existing Location ID *
              <input
                className={inputClass}
                type="number"
                min="1"
                required
                value={form.location_id}
                onChange={(e) => setForm({ ...form, location_id: e.target.value })}
              />
              <span className="block text-[10px] text-slate-500">
                Demo Guwahati district location ID: 317
              </span>
            </label>

            <label className="space-y-2 text-xs text-slate-400">
              Capacity (tons) *
              <input
                className={inputClass}
                type="number"
                min="0.01"
                step="0.01"
                required
                value={form.capacity_tons}
                onChange={(e) => setForm({ ...form, capacity_tons: e.target.value })}
                placeholder="500"
              />
            </label>

            <label className="space-y-2 text-xs text-slate-400">
              Utilized Capacity (tons) *
              <input
                className={inputClass}
                type="number"
                min="0"
                step="0.01"
                required
                value={form.utilized_capacity_tons}
                onChange={(e) => setForm({ ...form, utilized_capacity_tons: e.target.value })}
              />
            </label>

            <label className="space-y-2 text-xs text-slate-400">
              Operational Status *
              <select
                className={inputClass}
                value={form.operational_status}
                onChange={(e) => setForm({ ...form, operational_status: e.target.value })}
              >
                <option value="ACTIVE">Active</option>
                <option value="MAINTENANCE">Maintenance</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </label>

            <label className="space-y-2 text-xs text-slate-400">
              Contact Person
              <input
                className={inputClass}
                value={form.contact_person}
                onChange={(e) => setForm({ ...form, contact_person: e.target.value })}
                placeholder="Operations manager"
              />
            </label>

            <label className="space-y-2 text-xs text-slate-400">
              Contact Phone
              <input
                className={inputClass}
                value={form.contact_phone}
                onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                placeholder="Contact number"
              />
            </label>

            <div className="flex items-end gap-2">
              <button
                disabled={saving}
                type="submit"
                className="rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-50"
              >
                {saving ? "Saving..." : editingId ? "Update Hub" : "Create Hub"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm text-slate-300"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className={cardClass}>
        <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-lg font-semibold">Registered Logistics Hubs</h2>
            <p className="mt-1 text-xs text-slate-400">
              Live records retrieved from the ANVAYA backend.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              className={inputClass}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search hubs..."
            />
            <select
              className={inputClass}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-400">Loading logistics hubs...</p>
        ) : filteredHubs.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-slate-300">No logistics hubs found</p>
            <p className="mt-2 text-xs text-slate-500">
              Register a hub or change your search filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-700 text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-4">Hub</th>
                  <th className="px-3 py-4">Location</th>
                  <th className="px-3 py-4">Type</th>
                  <th className="px-3 py-4">Capacity</th>
                  <th className="px-3 py-4">Utilization</th>
                  <th className="px-3 py-4">Status</th>
                  <th className="px-3 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredHubs.map((hub) => {
                  const percentage =
                    hub.utilization_percentage ??
                    (hub.capacity_tons > 0
                      ? (hub.utilized_capacity_tons / hub.capacity_tons) * 100
                      : 0);

                  return (
                    <tr key={hub.id} className="border-b border-slate-800/80 hover:bg-white/[0.02]">
                      <td className="px-3 py-4">
                        <p className="font-semibold text-white">{hub.name}</p>
                        <p className="mt-1 text-[10px] text-slate-500">{hub.hub_code}</p>
                      </td>
                      <td className="px-3 py-4 text-slate-300">
                        {hub.location_name || `Location #${hub.location_id}`}
                        {hub.district_id && (
                          <p className="mt-1 text-[10px] text-slate-500">
                            District ID: {hub.district_id}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-4 text-slate-300">
                        {hub.hub_type.replaceAll("_", " ")}
                      </td>
                      <td className="px-3 py-4">
                        <p>{hub.capacity_tons} tons</p>
                        <p className="mt-1 text-[10px] text-slate-500">
                          {hub.available_capacity_tons ??
                            hub.capacity_tons - hub.utilized_capacity_tons} tons available
                        </p>
                      </td>
                      <td className="px-3 py-4">
                        <p>{Number(percentage).toFixed(1)}%</p>
                        <div className="mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-slate-700">
                          <div
                            className="h-full rounded-full bg-cyan-400"
                            style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-3 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                            hub.operational_status === "ACTIVE"
                              ? "bg-emerald-400/10 text-emerald-300"
                              : hub.operational_status === "MAINTENANCE"
                              ? "bg-amber-400/10 text-amber-300"
                              : "bg-slate-700 text-slate-300"
                          }`}
                        >
                          {hub.operational_status}
                        </span>
                      </td>
                      <td className="px-3 py-4">
                        <div className="flex gap-3">
                          <button
                            onClick={() => openEditForm(hub)}
                            className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteHub(hub.id)}
                            className="text-xs font-semibold text-red-400 hover:text-red-300"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="text-[10px] leading-5 text-slate-500">
        Data note: district representative points are not verified logistics
        facility coordinates. Demo hub capacity and contact information are
        sample values and should not be presented as verified operational data.
      </p>
    </div>
  );
}
