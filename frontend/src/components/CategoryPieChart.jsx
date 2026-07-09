import { useEffect, useState } from "react";
import { fetchCatStats } from "../api";

/* ── colour palette for each category slot ── */
const COLORS = ["var(--primary)","var(--secondary)","var(--tertiary)","var(--error)","var(--pill4-tx)"];

export default function CategoryPieChart() {
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    fetchCatStats()
      .then(r => setData(r.data.slice(0, 5))) // Show top 5 for the pie chart
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const total = data.reduce((s, d) => s + d.count, 0) || 1;

  /* Build conic-gradient string for the donut ring */
  const conicGradient = (() => {
    if (!data.length) return `var(--primary) 0% 100%`;
    let cursor = 0;
    const stops = data.map((d, i) => {
      const pct = (d.count / total) * 100;
      const from = cursor;
      cursor += pct;
      return `${COLORS[i % COLORS.length]} ${from.toFixed(1)}% ${cursor.toFixed(1)}%`;
    });
    return stops.join(", ");
  })();

  const topPct = data.length ? Math.round((data[0]?.count / total) * 100) : 100;

  return (
    <div className="card card-pad source-wrap">
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:32 }}>
        <h3 className="headline-sm" style={{ color:"var(--on-surface)" }}>Businesses by Category</h3>
      </div>

      {loading && <div className="state-box">Loading…</div>}
      {error   && <div className="state-box state-err">⚠ {error}</div>}

      {!loading && !error && (
        <div className="source-donut-area" style={{ gap: 40, padding: "20px 0" }}>
          {/* Donut ring */}
          <div className="donut-ring" style={{
            width: 240,
            height: 240,
            background: `conic-gradient(${conicGradient})`,
            boxShadow: "0 0 0 20px var(--sc) inset",
          }}>
            {/* inner hole */}
            <div style={{
              position:"absolute", width:"72%", height:"72%",
              background: "var(--sc)", borderRadius:"50%",
              display:"flex", alignItems:"center", justifyContent:"center",
              flexDirection:"column",
              gap: "4px"
            }}>
              <span className="donut-pct" style={{ fontSize: "36px" }}>{total.toLocaleString()}</span>
              <span className="donut-lbl" style={{ fontSize: "12px", letterSpacing: "0.1em" }}>TOP 5 TOTAL</span>
            </div>
          </div>

          {/* Legend */}
          <div className="source-legend">
            {data.map((d, i) => (
              <div className="source-legend-item" key={d.name}>
                <div className="source-legend-left">
                  <span className="legend-dot" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="body-md legend-name">{d.name}</span>
                </div>
                <span className="legend-count" style={{ fontWeight:700 }}>
                  {d.count.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
