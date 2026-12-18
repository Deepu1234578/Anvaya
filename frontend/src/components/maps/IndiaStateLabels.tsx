import { useMemo } from "react";
import { Marker } from "react-leaflet";
import L from "leaflet";
import type { DistrictFeatureCollection } from "../../api/gis";

export const INDIA_BOUNDS = L.latLngBounds(
  [6.0, 67.0],
  [38.5, 99.5]
);

const STATE_NAMES: Record<number, string> = {
  1: "Andhra Pradesh",
  2: "Arunachal Pradesh",
  3: "Assam",
  4: "Bihar",
  5: "Chhattisgarh",
  6: "Goa",
  7: "Gujarat",
  8: "Haryana",
  9: "Himachal Pradesh",
  10: "Jharkhand",
  11: "Karnataka",
  12: "Kerala",
  13: "Madhya Pradesh",
  14: "Maharashtra",
  15: "Manipur",
  16: "Meghalaya",
  17: "Mizoram",
  18: "Nagaland",
  19: "Odisha",
  20: "Punjab",
  21: "Rajasthan",
  22: "Sikkim",
  23: "Tamil Nadu",
  24: "Telangana",
  25: "Tripura",
  26: "Uttar Pradesh",
  27: "Uttarakhand",
  28: "West Bengal",
  29: "Andaman & Nicobar",
  30: "Chandigarh",
  31: "Dadra & Nagar Haveli and Daman & Diu",
  32: "Delhi",
  33: "Jammu & Kashmir",
  34: "Ladakh",
  35: "Lakshadweep",
  36: "Puducherry",
};

type StateLabel = {
  id: number;
  name: string;
  position: L.LatLng;
};

export default function IndiaStateLabels({
  districts,
}: {
  districts: DistrictFeatureCollection;
}) {
  const labels = useMemo<StateLabel[]>(() => {
    const grouped = new Map<number, GeoJSON.Feature[]>();

    for (const feature of districts.features) {
      const stateId = Number(feature.properties?.state_id);
      if (!STATE_NAMES[stateId]) continue;

      const existing = grouped.get(stateId) ?? [];
      existing.push(feature as unknown as GeoJSON.Feature);
      grouped.set(stateId, existing);
    }

    const result: StateLabel[] = [];

    for (const [id, features] of grouped) {
      const stateLayer = L.geoJSON({
        type: "FeatureCollection",
        features,
      } as GeoJSON.FeatureCollection);

      const bounds = stateLayer.getBounds();
      if (!bounds.isValid()) continue;

      // Position is calculated from this state's real district geometry.
      result.push({
        id,
        name: STATE_NAMES[id],
        position: bounds.getCenter(),
      });
    }

    return result;
  }, [districts]);

  return (
    <>
      {labels.map((state) => (
        <Marker
          key={state.id}
          position={state.position}
          interactive={false}
          keyboard={false}
          icon={L.divIcon({
            className: "anvaya-state-label-icon",
            html: `<span class="anvaya-state-label-text">${state.name}</span>`,
            iconSize: [150, 22],
            iconAnchor: [75, 11],
          })}
        />
      ))}
    </>
  );
}
