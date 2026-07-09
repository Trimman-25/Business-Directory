import { useEffect, useState } from "react";
import { fetchCityStats } from "../api";

const GRADIENTS = ["var(--gv0)","var(--gv1)","var(--gv2)","var(--gv3)","var(--gv4)"];

export default function CityChart({ selectedCity, onSelectCity }) {
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    fetchCityStats()
      .then(r => setData(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const max = data.length ? Math.max(...data.map(d => d.count)) : 1;

  return (
    <div className="card card-pad">
      <div className="city-chart-title">
        <h3 className="headline-sm" style={{ color: "var(--on-surface)" }}>
          Businesses by City
        </h3>
        <span className="material-symbols-outlined more-icon">more_vert</span>
      </div>

      {loading && <div className="state-box">Loading…</div>}
      {error   && <div className="state-box state-err">⚠ {error}</div>}

      {!loading && !error && (
        <div className="city-bars">
          {data.map((d, i) => (
            <div
              className={`city-bar-wrap${selectedCity === d.name ? " selected" : ""}`}
              key={d.name}
              onClick={() => {
                if (onSelectCity) {
                  onSelectCity(d.name === selectedCity ? "" : d.name);
                }
              }}
            >
              <span className="city-bar-count">{d.count}</span>
              <div
                className="city-bar"
                title={`${d.name}: ${d.count}`}
                style={{
                  height: `calc(${Math.max(8, (d.count / max) * 100)}% - 48px)`,
                  background: GRADIENTS[i % GRADIENTS.length],
                }}
              />
              <span className="city-bar-label label-sm">{d.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
