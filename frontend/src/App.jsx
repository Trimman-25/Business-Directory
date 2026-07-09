import { useEffect, useState } from "react";
import { fetchSummary } from "./api";
import CityChart      from "./components/CityChart";
import CategoryPieChart from "./components/CategoryPieChart";
import ListingsSection from "./components/ListingsSection";
import "./index.css";

const KPI_META = [
  { key:"total_listings",   icon:"list",     iconClass:"primary",   badge:"+12.5%", label:"Total Listings"  },
  { key:"total_cities",     icon:"map",      iconClass:"secondary",  badge:null,     label:"Cities Covered"  },
  { key:"total_categories", icon:"category", iconClass:"tertiary",   badge:null,     label:"Categories"      },
  { key:"total_sources",    icon:"database", iconClass:"error",      badge:null,     label:"Data Sources"    },
];

function KPICard({ icon, iconClass, badge, label, value }) {
  return (
    <div className="card kpi-card">
      <div className="kpi-top">
        <span className={`material-symbols-outlined kpi-icon ${iconClass}`}>{icon}</span>
        {badge && <span className="kpi-badge label-sm">{badge}</span>}
      </div>
      <div className="kpi-value display-kpi">
        {value != null ? Number(value).toLocaleString() : "—"}
      </div>
      <div className="kpi-label label-md">{label}</div>
    </div>
  );
}

function MobileNav() {
  const [active, setActive] = useState("home");
  const items = [
    { id:"home",    icon:"home",     label:"Home"    },
    { id:"browse",  icon:"search",   label:"Browse"  },
    { id:"stats",   icon:"insights", label:"Stats"   },
    { id:"profile", icon:"person",   label:"Profile" },
  ];
  return (
    <nav className="bottom-nav">
      {items.map(({ id, icon, label }) => (
        <button
          key={id}
          className={`bnav-btn${active === id ? " active" : ""}`}
          onClick={() => setActive(id)}
        >
          <span className="material-symbols-outlined">{icon}</span>
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}

export default function App() {
  const [summary, setSummary] = useState(null);
  const [cityFilter, setCityFilter] = useState("");

  useEffect(() => {
    fetchSummary().then(setSummary).catch(() => {});
  }, []);

  return (
    <>
      {/* ── Top App Bar ─────────────────────────── */}
      <header className="topbar">
        <div className="topbar-brand">
          <span className="material-symbols-outlined topbar-icon">analytics</span>
          <div>
            <div className="brand-title">BizInsight</div>
            <div className="brand-sub">Business Listings Dashboard</div>
          </div>
        </div>
        <div className="live-badge">
          <span className="live-dot" />
          <span>Live Data · FastAPI + MySQL</span>
        </div>
      </header>

      {/* ── Main Content ────────────────────────── */}
      <main className="main">

        {/* KPI Stats */}
        <section className="kpi-grid">
          {KPI_META.map(m => (
            <KPICard
              key={m.key}
              icon={m.icon}
              iconClass={m.iconClass}
              badge={m.badge}
              label={m.label}
              value={summary?.[m.key]}
            />
          ))}
        </section>

        {/* City Bar Chart  +  Category Pie Chart */}
        <section className="charts-row">
          <CityChart selectedCity={cityFilter} onSelectCity={setCityFilter} />
          <CategoryPieChart />
        </section>

        {/* Business listings */}
        <ListingsSection cityFilter={cityFilter} setCityFilter={setCityFilter} />

      </main>

      {/* ── Mobile Bottom Nav ───────────────────── */}
      <MobileNav />
    </>
  );
}
