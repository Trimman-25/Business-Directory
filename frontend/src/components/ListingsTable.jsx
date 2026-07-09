import React, { useEffect, useState, useCallback } from "react";
import { fetchListings, fetchCategories, fetchCities } from "../api";

const PAGE_SIZE = 20;

export default function ListingsTable() {
  const [rows, setRows]           = useState([]);
  const [total, setTotal]         = useState(0);
  const [page, setPage]           = useState(0);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  // Filter state
  const [search, setSearch]       = useState("");
  const [category, setCategory]   = useState("");
  const [city, setCity]           = useState("");
  const [categories, setCategories] = useState([]);
  const [cities, setCities]         = useState([]);

  // Load filter options once
  useEffect(() => {
    fetchCategories().then(r => setCategories(r.categories)).catch(() => {});
    fetchCities().then(r => setCities(r.cities)).catch(() => {});
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    fetchListings({ category, city, query: search, limit: PAGE_SIZE, offset: page * PAGE_SIZE })
      .then(res => { setRows(res.data); setTotal(res.total); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [category, city, search, page]);

  useEffect(() => { load(); }, [load]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const handleFilterChange = () => { setPage(0); };

  return (
    <div className="table-card">
      <div className="table-header">
        <h2 className="chart-title">📋 Business Listings
          <span className="badge">{total.toLocaleString()} total</span>
        </h2>

        {/* Filter bar */}
        <div className="filter-bar">
          <input
            id="search-input"
            className="filter-input"
            type="text"
            placeholder="Search by name…"
            value={search}
            onChange={e => { setSearch(e.target.value); handleFilterChange(); }}
          />
          <select
            id="category-select"
            className="filter-select"
            value={category}
            onChange={e => { setCategory(e.target.value); handleFilterChange(); }}
          >
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select
            id="city-select"
            className="filter-select"
            value={city}
            onChange={e => { setCity(e.target.value); handleFilterChange(); }}
          >
            <option value="">All Cities</option>
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {error && <div className="chart-placeholder error">⚠ {error}</div>}

      <div className="table-wrapper">
        <table className="listings-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Business Name</th>
              <th>Category</th>
              <th>City</th>
              <th>Phone</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="skeleton-row">
                    {Array.from({ length: 6 }).map((_, j) => <td key={j}><span className="skeleton" /></td>)}
                  </tr>
                ))
              : rows.map((r, i) => (
                  <tr key={r.id}>
                    <td className="muted">{page * PAGE_SIZE + i + 1}</td>
                    <td className="bold">{r.business_name}</td>
                    <td><span className="pill cat">{r.category}</span></td>
                    <td>{r.city}</td>
                    <td className="mono">{r.phone || "—"}</td>
                    <td><span className="pill src">{r.source}</span></td>
                  </tr>
                ))
            }
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button
          id="prev-page"
          className="page-btn"
          disabled={page === 0}
          onClick={() => setPage(p => p - 1)}
        >← Prev</button>
        <span className="page-info">Page {page + 1} / {totalPages || 1}</span>
        <button
          id="next-page"
          className="page-btn"
          disabled={page + 1 >= totalPages}
          onClick={() => setPage(p => p + 1)}
        >Next →</button>
      </div>
    </div>
  );
}
