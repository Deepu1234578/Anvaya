
import axios from "axios";

const API_URL = "https://anvaya-9dac.onrender.com";

export interface OverviewStats {
  total_roads: number;
  named_roads: number;
  highway_categories: number;
  roads_with_risk_data: number;
  total_districts: number;
}

export async function getOverviewStats(): Promise<OverviewStats> {
  const response = await axios.get<{ overview: OverviewStats }>(
    `${API_URL}/api/overview/stats`
  );

  return response.data.overview;
}
