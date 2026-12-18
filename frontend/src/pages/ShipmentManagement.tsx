
import { useCallback, useEffect, useState } from "react";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

type Shipment = {
  id: number;
  shipment_code: string;
  origin: string;
  destination: string;
  cargo_description: string;
  weight_kg: number;
  status: string;
  created_at: string;
  updated_at: string;
};

const emptyForm = {
  origin: "",
  destination: "",
  cargo_description: "",
  weight_kg: "",
};

const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-400/10 text-amber-300 border-amber-400/20",
  PICKED_UP: "bg-blue-400/10 text-blue-300 border-blue-400/20",
  IN_TRANSIT: "bg-cyan-400/10 text-cyan-300 border-cyan-400/20",
  DELIVERED: "bg-emerald-400/10 text-emerald-300 border-emerald-400/20",
  CANCELLED: "bg-red-400/10 text-red-300 border-red-400/20",
};

export default function ShipmentManagement() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadShipments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/api/shipments/`);

      if (!response.ok) {
        throw new Error("Unable to load shipments.");
      }

      const data = await response.json();
      setShipments(data.shipments || []);
    } catch {
      setError("Cannot connect to the shipment API. Check that your backend is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadShipments();
  }, [loadShipments]);

  const createShipment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_BASE}/api/shipments/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          weight_kg: Number(form.weight_kg),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to create shipment.");
      }

      setSuccess(`Shipment ${data.shipment_code} created successfully.`);
      setForm(emptyForm);
      await loadShipments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Shipment creation failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const updateStatus = async (shipment: Shipment, status: string) => {
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_BASE}/api/shipments/${shipment.id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to update status.");
      }

      setSuccess(`${shipment.shipment_code} updated to ${status}.`);
      await loadShipments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Status update failed.");
    }
  };

  const deleteShipment = async (shipment: Shipment) => {
    if (!window.confirm(`Delete shipment ${shipment.shipment_code}?`)) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_BASE}/api/shipments/${shipment.id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to delete shipment.");
      }

      setSuccess(`${shipment.shipment_code} deleted successfully.`);
      await loadShipments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Shipment deletion failed.");
    }
  };

  const filteredShipments = shipments.filter((shipment) => {
    const term = search.toLowerCase();

    const matchesSearch = [
      shipment.shipment_code,
      shipment.origin,
      shipment.destination,
      shipment.cargo_description,
    ].some((value) => value.toLowerCase().includes(term));

    const matchesStatus =
      statusFilter === "ALL" || shipment.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const countStatus = (status: string) =>
    shipments.filter((shipment) => shipment.status === status).length;

  const inputClass =
    "mt-2 w-full rounded-lg border border-slate-700 bg-[#080f18] px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400";

  return (
    <div className="min-h-screen bg-[#05080d] text-white">
      <main className="space-y-7">
        <section>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-cyan-400">
            ANVAYA / OPERATIONS
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">
            Shipment Management
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Create, manage and monitor logistics shipments across the network.
          </p>
        </section>

        {error && (
          <div className="rounded-lg border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-300">
            {success}
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Shipments", value: shipments.length, color: "text-cyan-300" },
            { label: "Pending", value: countStatus("PENDING"), color: "text-amber-300" },
            { label: "In Transit", value: countStatus("IN_TRANSIT"), color: "text-blue-300" },
            { label: "Delivered", value: countStatus("DELIVERED"), color: "text-emerald-300" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-800 bg-[#0b141d] p-5"
            >
              <p className="text-xs text-slate-400">{item.label}</p>
              <p className={`mt-3 text-3xl font-bold ${item.color}`}>
                {item.value}
              </p>
            </div>
          ))}
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#0b141d] p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold">Create New Shipment</h2>
            <p className="mt-1 text-xs text-slate-400">
              Enter cargo and transportation details.
            </p>
          </div>

          <form onSubmit={createShipment} className="grid gap-5 md:grid-cols-2">
            <label className="text-xs text-slate-400">
              Origin
              <input
                className={inputClass}
                placeholder="e.g. Guwahati, Assam"
                value={form.origin}
                onChange={(e) => setForm({ ...form, origin: e.target.value })}
                required
                minLength={2}
                maxLength={255}
              />
            </label>

            <label className="text-xs text-slate-400">
              Destination
              <input
                className={inputClass}
                placeholder="e.g. Shillong, Meghalaya"
                value={form.destination}
                onChange={(e) => setForm({ ...form, destination: e.target.value })}
                required
                minLength={2}
                maxLength={255}
              />
            </label>

            <label className="text-xs text-slate-400">
              Cargo Description
              <input
                className={inputClass}
                placeholder="e.g. Medical Supplies"
                value={form.cargo_description}
                onChange={(e) =>
                  setForm({ ...form, cargo_description: e.target.value })
                }
                required
                minLength={2}
                maxLength={500}
              />
            </label>

            <label className="text-xs text-slate-400">
              Weight (KG)
              <input
                className={inputClass}
                type="number"
                min="0.01"
                step="any"
                placeholder="Enter cargo weight"
                value={form.weight_kg}
                onChange={(e) => setForm({ ...form, weight_kg: e.target.value })}
                required
              />
            </label>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-cyan-400 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50"
              >
                {submitting ? "Creating..." : "+ Create Shipment"}
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#0b141d] p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Shipment Records</h2>
              <p className="mt-1 text-xs text-slate-400">
                Live records retrieved from the ANVAYA database.
              </p>
            </div>

            <button
              onClick={loadShipments}
              className="rounded-lg border border-cyan-400/30 px-4 py-2 text-xs text-cyan-300 hover:bg-cyan-400/10"
            >
              ↻ Refresh
            </button>
          </div>

          <div className="mb-5 grid gap-3 md:grid-cols-2">
            <input
              className={inputClass.replace("mt-2 ", "")}
              placeholder="Search shipment, origin or destination..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              className={inputClass.replace("mt-2 ", "")}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="PICKED_UP">Picked Up</option>
              <option value="IN_TRANSIT">In Transit</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-slate-400">
              Loading shipments...
            </p>
          ) : filteredShipments.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-3xl">◈</p>
              <p className="mt-3 text-sm text-slate-300">
                No shipments found
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Create a shipment using the form above.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-xs text-slate-500">
                    <th className="px-3 py-4">Shipment ID</th>
                    <th className="px-3 py-4">Route</th>
                    <th className="px-3 py-4">Cargo</th>
                    <th className="px-3 py-4">Weight</th>
                    <th className="px-3 py-4">Status</th>
                    <th className="px-3 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredShipments.map((shipment) => (
                    <tr
                      key={shipment.id}
                      className="border-b border-slate-800/70 hover:bg-white/[0.02]"
                    >
                      <td className="px-3 py-4 font-semibold text-cyan-300">
                        {shipment.shipment_code}
                      </td>
                      <td className="px-3 py-4">
                        <div>{shipment.origin}</div>
                        <div className="mt-1 text-xs text-slate-500">
                          ↓ {shipment.destination}
                        </div>
                      </td>
                      <td className="px-3 py-4 text-slate-300">
                        {shipment.cargo_description}
                      </td>
                      <td className="px-3 py-4 text-slate-300">
                        {shipment.weight_kg} kg
                      </td>
                      <td className="px-3 py-4">
                        <span
                          className={`rounded-full border px-3 py-1 text-[10px] font-bold ${statusStyles[shipment.status] || "border-slate-700 text-slate-300"}`}
                        >
                          {shipment.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Update status for ${shipment.shipment_code}`}
                            className="max-w-36 rounded-md border border-slate-700 bg-[#080f18] px-2 py-2 text-xs text-white"
                            value={shipment.status}
                            onChange={(e) => updateStatus(shipment, e.target.value)}
                          >
                            <option value="PENDING">Pending</option>
                            <option value="PICKED_UP">Picked Up</option>
                            <option value="IN_TRANSIT">In Transit</option>
                            <option value="DELIVERED">Delivered</option>
                            <option value="CANCELLED">Cancelled</option>
                          </select>

                          <button
                            onClick={() => deleteShipment(shipment)}
                            className="rounded-md border border-red-400/20 px-3 py-2 text-xs text-red-300 hover:bg-red-400/10"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
