import { useCallback, useEffect, useRef, useState } from "react";
import { fetchCategories, fetchCities, fetchListings } from "../api";

const PAGE_SIZE = 20;

/* Map category → deterministic pill colour index */
const catColorCache = {};
let colorCounter = 0;
function catIndex(name) {
  if (catColorCache[name] === undefined) {
    catColorCache[name] = colorCounter++ % 5;
  }
  return catColorCache[name];
}

/* Visible page numbers around current page */
function pageNumbers(current, total) {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i);
  const pages = [];
  if (current > 1)       pages.push(0);
  if (current > 2)       pages.push("…");
  for (let p = Math.max(0, current - 1); p <= Math.min(total - 1, current + 1); p++) pages.push(p);
  if (current < total - 3) pages.push("…");
  if (current < total - 2) pages.push(total - 1);
  return [...new Set(pages)];
}

export default function ListingsSection({ cityFilter, setCityFilter }) {
  const [rows, setRows]         = useState([]);
  const [total, setTotal]       = useState(0);
  const [page, setPage]         = useState(0);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  const [search, setSearch]     = useState("");
  const [category, setCategory] = useState("");

  const [cities, setCities]       = useState([]);
  const [categories, setCats]     = useState([]);

  const searchTimer = useRef(null);

  /* Load dropdown options once */
  useEffect(() => {
    fetchCities().then(r => setCities(r.cities)).catch(() => {});
    fetchCategories().then(r => setCats(r.categories)).catch(() => {});
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    fetchListings({ city: cityFilter, category, query: search, limit: PAGE_SIZE, offset: page * PAGE_SIZE })
      .then(r => { setRows(r.data); setTotal(r.total); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [cityFilter, category, search, page]);

  useEffect(() => { load(); }, [load]);

  /* Debounced search */
  const handleSearch = (v) => {
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => { setSearch(v); setPage(0); }, 350);
  };

  const handleCity = (v)     => { setCityFilter(v); setPage(0); };
  const handleCategory = (v) => { setCategory(v); setPage(0); };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pages = pageNumbers(page, totalPages);

  return (
    <div className="card" style={{ overflow:"hidden" }}>
      {/* Header + filters */}
      <div className="listings-header">
        <div className="listings-title-row">
          <h3 className="headline-sm" style={{ color:"var(--on-surface)" }}>Business Listings</h3>
          <span className="listings-count-badge">{total.toLocaleString()}</span>
        </div>

        <div className="filter-row">
          {/* Search */}
          <div className="search-wrap">
            <span className="material-symbols-outlined search-icon">search</span>
            <input
              id="listing-search"
              className="filter-input"
              type="text"
              placeholder="Search by name…"
              onChange={e => handleSearch(e.target.value)}
            />
          </div>

          {/* City */}
          <div className="select-wrap">
            <select
              id="city-filter"
              className="filter-select"
              value={cityFilter}
              onChange={e => handleCity(e.target.value)}
            >
              <option value="">All Cities</option>
              {cities.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <span className="material-symbols-outlined select-chevron">expand_more</span>
          </div>

          {/* Category */}
          <div className="select-wrap">
            <select
              id="category-filter"
              className="filter-select"
              value={category}
              onChange={e => handleCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <span className="material-symbols-outlined select-chevron">expand_more</span>
          </div>
        </div>
      </div>

      {/* List */}
      <div className="listing-list">
        {error && <div className="state-box state-err">⚠ {error}</div>}

        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="listing-item">
                <div className="listing-left" style={{ gap:8 }}>
                  <div className="skeleton skel-bar" style={{ width:"55%" }} />
                  <div className="skeleton skel-bar" style={{ width:"35%", height:12 }} />
                </div>
                <div className="listing-center">
                  <div className="skeleton" style={{ width:70, height:20, borderRadius:9999 }} />
                </div>
                <div className="listing-right" style={{ gap:6 }}>
                  <div className="skeleton skel-bar" style={{ width:110 }} />
                  <div className="skeleton skel-bar" style={{ width:80, height:12 }} />
                </div>
              </div>
            ))
          : rows.map(r => {
              const ci = catIndex(r.category);
              return (
                <div className="listing-item" key={r.id}>
                  {/* Left */}
                  <div className="listing-left">
                    <span className="listing-name body-lg">{r.business_name}</span>
                    <div className="listing-meta">
                      <span className="material-symbols-outlined">location_on</span>
                      <span>{r.city}</span>
                    </div>
                  </div>

                  {/* Center — category pill (hidden on mobile via CSS) */}
                  <div className="listing-center">
                    <span className={`cat-pill pill-${ci}`}>{r.category}</span>
                  </div>

                  {/* Right */}
                  <div className="listing-right">
                    <div className="listing-phone">
                      <span className="material-symbols-outlined">call</span>
                      <span>{r.phone || "—"}</span>
                    </div>
                    <div className="listing-source">
                      <span className="material-symbols-outlined">source</span>
                      <span>{r.source}</span>
                    </div>
                  </div>
                </div>
              );
            })
        }
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button
          id="prev-page"
          className="page-nav"
          disabled={page === 0}
          onClick={() => setPage(p => p - 1)}
        >
          Previous
        </button>

        <div className="page-nums">
          {pages.map((p, i) =>
            p === "…"
              ? <span key={`e${i}`} style={{ color:"var(--on-surface-v)", padding:"0 4px" }}>…</span>
              : (
                <button
                  key={p}
                  className={`page-num${p === page ? " active" : ""}`}
                  onClick={() => setPage(p)}
                >
                  {p + 1}
                </button>
              )
          )}
        </div>

        <button
          id="next-page"
          className="page-nav"
          disabled={page + 1 >= totalPages}
          onClick={() => setPage(p => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
