
import axios from "axios";

const API_URL = "http://127.0.0.1:8000";

export interface RoadProperties {
  id: number;
  name: string | null;
  highway: string | null;
}

export interface RoadFeature {
  type: "Feature";
  geometry: GeoJSON.Geometry;
  properties: RoadProperties;
}

export interface RoadFeatureCollection {
  type: "FeatureCollection";
  features: RoadFeature[];
}

export interface DistrictProperties {
  id: number;
  district: string;
  state_id: number;
}

export interface DistrictFeature {
  type: "Feature";
  geometry: GeoJSON.Geometry;
  properties: DistrictProperties;
}

export interface DistrictFeatureCollection {
  type: "FeatureCollection";
  features: DistrictFeature[];
}

export async function getRoadMap(bounds: {
  min_lon: number;
  min_lat: number;
  max_lon: number;
  max_lat: number;
}): Promise<RoadFeatureCollection> {
  const response = await axios.get<RoadFeatureCollection>(
    `${API_URL}/api/roads/map`,
    {
      params: {
        ...bounds,
        limit: 2000,
      },
    }
  );

  return response.data;
}

export async function getDistrictMap(): Promise<DistrictFeatureCollection> {
  const response = await axios.get<DistrictFeatureCollection>(
    `${API_URL}/api/districts/map`,
    {
      params: {
        limit: 1000,
      },
    }
  );

  return response.data;
}
