
const API_BASE = "https://lgd-json-api.vercel.app/api";

export type IndiaState = {
  code: string;
  name: string;
  type: "S" | "U";
};

export type IndiaDistrict = {
  code: string;
  name: string;
  stateCode: string;
  stateName: string;
};

export type IndiaCity = {
  code: string;
  name: string;
  districtCode: string | null;
  districtName: string | null;
  stateCode: string;
  stateName: string;
  type: string | null;
};

type PaginatedResponse<T> = {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
};

async function fetchAllPages<T>(
  endpoint: string,
  params: Record<string, string> = {}
): Promise<T[]> {
  const results: T[] = [];
  let page = 1;

  while (true) {
    const url = new URL(`${API_BASE}/${endpoint}`);

    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });

    url.searchParams.set("page", String(page));
    url.searchParams.set("limit", "100");

    const response = await fetch(url.toString());

    if (!response.ok) {
      throw new Error(`Location API error: ${response.status}`);
    }

    const result: PaginatedResponse<T> = await response.json();

    results.push(...result.data);

    if (page >= result.pagination.pages) {
      break;
    }

    page++;
  }

  return results;
}

export const getStates = () =>
  fetchAllPages<IndiaState>("states");

export const getDistricts = (stateCode: string) =>
  fetchAllPages<IndiaDistrict>("districts", {
    stateCode,
  });

export const getCities = (districtCode: string) =>
  fetchAllPages<IndiaCity>("cities", {
    districtCode,
  });
