
const BASE_URL = "http://localhost:8000";

async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}


export const fetchSummary    = () => apiFetch("/api/stats/summary");
export const fetchCityStats  = () => apiFetch("/api/stats/cities");
export const fetchCatStats   = () => apiFetch("/api/stats/categories");
export const fetchSrcStats   = () => apiFetch("/api/stats/sources");


export const fetchListings = ({ category, city, query, limit = 20, offset = 0 } = {}) => {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (city)     params.set("city", city);
  if (query)    params.set("query", query);
  params.set("limit",  limit);
  params.set("offset", offset);
  return apiFetch(`/api/listings?${params.toString()}`);
};

export const fetchCategories = () => apiFetch("/api/categories");
export const fetchCities     = () => apiFetch("/api/cities");
