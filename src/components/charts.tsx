import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Table2, BarChart3 } from "lucide-react";

// Bảng màu biểu đồ — đã kiểm định CVD (validate_palette: 3 slot đạt all-pairs).
export const SERIES = ["#4338F5", "#F2A600", "#00B894"];
const GRID = "#ECEBF5";
const AXIS = "#9391B0";

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(600);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver((e) => setW(Math.max(200, e[0].contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return m * p;
}

const topRounded = (x: number, y: number, w: number, h: number, r = 4) => {
  if (h <= 0) return "";
  const rr = Math.min(r, h, w / 2);
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
};

function Tip({ x, y, children, w }: { x: number; y: number; w: number; children: ReactNode }) {
  const left = Math.min(Math.max(8, x - 80), w - 170);
  return (
    <div className="chart-tip" style={{ left, top: Math.max(0, y - 8) }}>
      {children}
    </div>
  );
}

export function ChartCard({
  title, sub, legend, table, children, actions,
}: { title: string; sub?: string; legend?: { label: string; color: string; value?: string }[]; table?: { head: string[]; rows: (string | number)[][] }; children: ReactNode; actions?: ReactNode }) {
  const [view, setView] = useState<"chart" | "table">("chart");
  return (
    <div className="card chart-card">
      <div className="chart-head">
        <div className="stack gap-4 grow">
          <h3>{title}</h3>
          {sub && <span className="muted xs">{sub}</span>}
        </div>
        {actions}
        {table && (
          <button className="btn btn-ghost btn-xs" onClick={() => setView(view === "chart" ? "table" : "chart")} title="Đổi chế độ xem">
            {view === "chart" ? <Table2 /> : <BarChart3 />}
            {view === "chart" ? "Bảng" : "Biểu đồ"}
          </button>
        )}
      </div>
      {legend && view === "chart" && (
        <div className="chart-legend">
          {legend.map((l) => (
            <span key={l.label} className="row gap-6">
              <span className="dot" style={{ background: l.color, width: 10, height: 10, borderRadius: 3 }} />
              {l.label}
              {l.value && <b className="tabular">{l.value}</b>}
            </span>
          ))}
        </div>
      )}
      <div className="chart-body">
        {view === "chart" || !table ? (
          children
        ) : (
          <div className="table-wrap" style={{ maxHeight: 280 }}>
            <table className="table">
              <thead>
                <tr>{table.head.map((h) => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {table.rows.map((r, i) => (
                  <tr key={i}>{r.map((c, j) => <td key={j} className={j > 0 ? "num" : ""}>{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function Columns({ data, fmt = String, height = 220, color = SERIES[0] }: { data: { label: string; value: number }[]; fmt?: (n: number) => string; height?: number; color?: string }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [hov, setHov] = useState<number | null>(null);
  const pad = { l: 40, r: 8, t: 22, b: 26 };
  const iw = w - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const max = niceMax(Math.max(...data.map((d) => d.value), 1));
  const band = iw / Math.max(1, data.length);
  const bw = Math.min(24, band * 0.62);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const maxIdx = data.reduce((m, d, i) => (d.value > data[m].value ? i : m), 0);
  const every = Math.ceil(data.length / Math.max(1, Math.floor(iw / 46)));
  return (
    <div ref={ref} className="chart-wrap">
      <svg width={w} height={height} role="img">
        {ticks.map((t) => {
          const y = pad.t + ih - (t / max) * ih;
          return (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={y} y2={y} stroke={GRID} />
              <text x={pad.l - 8} y={y + 4} textAnchor="end" fontSize="11" fill={AXIS}>{fmt(t)}</text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const h = (d.value / max) * ih;
          const x = pad.l + band * i + (band - bw) / 2;
          const y = pad.t + ih - h;
          return (
            <g key={i}>
              <path d={topRounded(x, y, bw, h)} fill={color} opacity={hov === null || hov === i ? 1 : 0.45} />
              {i === maxIdx && d.value > 0 && (
                <text x={x + bw / 2} y={y - 7} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink)">{fmt(d.value)}</text>
              )}
              {i % every === 0 && (
                <text x={pad.l + band * i + band / 2} y={height - 8} textAnchor="middle" fontSize="11" fill={AXIS}>{d.label}</text>
              )}
              <rect x={pad.l + band * i} y={pad.t} width={band} height={ih} fill="transparent" onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)} />
            </g>
          );
        })}
      </svg>
      {hov !== null && (
        <Tip x={pad.l + band * hov + band / 2} y={pad.t + ih - (data[hov].value / max) * ih - 40} w={w}>
          <div className="xs muted">{data[hov].label}</div>
          <div className="row gap-6"><span className="dot" style={{ background: color }} /><b>{fmt(data[hov].value)}</b></div>
        </Tip>
      )}
    </div>
  );
}

export function StackedColumns({
  data, keys, labels, fmt = String, height = 240,
}: { data: { label: string; [k: string]: number | string }[]; keys: string[]; labels: string[]; fmt?: (n: number) => string; height?: number }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [hov, setHov] = useState<number | null>(null);
  const pad = { l: 46, r: 8, t: 22, b: 26 };
  const iw = w - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const totals = data.map((d) => keys.reduce((s, k) => s + (Number(d[k]) || 0), 0));
  const max = niceMax(Math.max(...totals, 1));
  const band = iw / Math.max(1, data.length);
  const bw = Math.min(24, band * 0.62);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const every = Math.ceil(data.length / Math.max(1, Math.floor(iw / 46)));
  const maxIdx = totals.reduce((m, t, i) => (t > totals[m] ? i : m), 0);
  return (
    <div ref={ref} className="chart-wrap">
      <svg width={w} height={height} role="img">
        {ticks.map((t) => {
          const y = pad.t + ih - (t / max) * ih;
          return (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={y} y2={y} stroke={GRID} />
              <text x={pad.l - 8} y={y + 4} textAnchor="end" fontSize="11" fill={AXIS}>{fmt(t)}</text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const x = pad.l + band * i + (band - bw) / 2;
          let acc = 0;
          const segs = keys.map((k, ki) => ({ k, ki, v: Number(d[k]) || 0 })).filter((s) => s.v > 0);
          return (
            <g key={i} opacity={hov === null || hov === i ? 1 : 0.45}>
              {segs.map((s, si) => {
                const h = (s.v / max) * ih;
                const y = pad.t + ih - acc - h;
                acc += h;
                const isTop = si === segs.length - 1;
                const gap = si > 0 ? 2 : 0;
                return isTop ? (
                  <path key={s.k} d={topRounded(x, y, bw, Math.max(0, h - gap))} fill={SERIES[s.ki]} />
                ) : (
                  <rect key={s.k} x={x} y={y + (si > 0 ? 0 : 0)} width={bw} height={Math.max(0, h - gap)} fill={SERIES[s.ki]} />
                );
              })}
              {i === maxIdx && totals[i] > 0 && (
                <text x={x + bw / 2} y={pad.t + ih - (totals[i] / max) * ih - 7} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink)">{fmt(totals[i])}</text>
              )}
              {i % every === 0 && <text x={pad.l + band * i + band / 2} y={height - 8} textAnchor="middle" fontSize="11" fill={AXIS}>{d.label}</text>}
              <rect x={pad.l + band * i} y={pad.t} width={band} height={ih} fill="transparent" onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)} />
            </g>
          );
        })}
      </svg>
      {hov !== null && (
        <Tip x={pad.l + band * hov + band / 2} y={pad.t + ih - (totals[hov] / max) * ih - 80} w={w}>
          <div className="xs muted mb-8">{data[hov].label}</div>
          {keys.map((k, ki) => (
            <div key={k} className="row gap-6 between xs" style={{ minWidth: 150 }}>
              <span className="row gap-6"><span className="dot" style={{ background: SERIES[ki] }} />{labels[ki]}</span>
              <b className="tabular">{fmt(Number(data[hov][k]) || 0)}</b>
            </div>
          ))}
          <div className="row between xs mt-4" style={{ borderTop: "1px solid var(--line)", paddingTop: 4 }}><span>Tổng</span><b>{fmt(totals[hov])}</b></div>
        </Tip>
      )}
    </div>
  );
}

export function AreaChart({ data, fmt = String, height = 230, color = SERIES[0] }: { data: { label: string; value: number }[]; fmt?: (n: number) => string; height?: number; color?: string }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [hov, setHov] = useState<number | null>(null);
  const pad = { l: 40, r: 44, t: 18, b: 26 };
  const iw = w - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const max = niceMax(Math.max(...data.map((d) => d.value), 1));
  const X = (i: number) => pad.l + (data.length <= 1 ? iw / 2 : (i / (data.length - 1)) * iw);
  const Y = (v: number) => pad.t + ih - (v / max) * ih;
  const line = data.map((d, i) => `${i ? "L" : "M"}${X(i)},${Y(d.value)}`).join("");
  const area = line + `L${X(data.length - 1)},${pad.t + ih}L${X(0)},${pad.t + ih}Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const every = Math.ceil(data.length / Math.max(1, Math.floor(iw / 56)));
  const last = data.length - 1;
  const onMove = (e: React.MouseEvent<SVGRectElement>) => {
    const r = (e.currentTarget as SVGRectElement).getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width) * (data.length - 1));
    setHov(Math.max(0, Math.min(last, i)));
  };
  return (
    <div ref={ref} className="chart-wrap">
      <svg width={w} height={height} role="img">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={w - pad.r} y1={Y(t)} y2={Y(t)} stroke={GRID} />
            <text x={pad.l - 8} y={Y(t) + 4} textAnchor="end" fontSize="11" fill={AXIS}>{fmt(t)}</text>
          </g>
        ))}
        <path d={area} fill={color} opacity={0.1} />
        <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => i % every === 0 && <text key={i} x={X(i)} y={height - 8} textAnchor="middle" fontSize="11" fill={AXIS}>{d.label}</text>)}
        {last >= 0 && (
          <>
            <circle cx={X(last)} cy={Y(data[last].value)} r={5} fill={color} stroke="#fff" strokeWidth={2} />
            <text x={X(last) + 9} y={Y(data[last].value) + 4} fontSize="12" fontWeight="700" fill="var(--ink)">{fmt(data[last].value)}</text>
          </>
        )}
        {hov !== null && (
          <>
            <line x1={X(hov)} x2={X(hov)} y1={pad.t} y2={pad.t + ih} stroke="var(--ink-3)" strokeOpacity={0.35} />
            <circle cx={X(hov)} cy={Y(data[hov].value)} r={5} fill={color} stroke="#fff" strokeWidth={2} />
          </>
        )}
        <rect x={pad.l} y={pad.t} width={iw} height={ih} fill="transparent" onMouseMove={onMove} onMouseLeave={() => setHov(null)} />
      </svg>
      {hov !== null && (
        <Tip x={X(hov)} y={Y(data[hov].value) - 52} w={w}>
          <div className="xs muted">{data[hov].label}</div>
          <div className="row gap-6"><span className="dot" style={{ background: color }} /><b>{fmt(data[hov].value)}</b></div>
        </Tip>
      )}
    </div>
  );
}

export function HBars({ data, fmt = String, color = SERIES[0], max: maxIn }: { data: { label: string; value: number; sub?: string }[]; fmt?: (n: number) => string; color?: string; max?: number }) {
  const max = maxIn ?? Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="hbars">
      {data.map((d) => (
        <div key={d.label} className="hbar-row" title={`${d.label}: ${fmt(d.value)}`}>
          <div className="hbar-label truncate">{d.label}</div>
          <div className="hbar-track">
            <span style={{ width: `${(d.value / max) * 100}%`, background: color }} />
          </div>
          <div className="hbar-val tabular">{fmt(d.value)}</div>
        </div>
      ))}
    </div>
  );
}

export function Donut({ data, size = 168, center }: { data: { label: string; value: number }[]; size?: number; center?: ReactNode }) {
  const [hov, setHov] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = size / 2 - 12;
  const c = 2 * Math.PI * r;
  let acc = 0;
  const gap = data.filter((d) => d.value > 0).length > 1 ? 3 : 0;
  return (
    <div className="donut" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={GRID} strokeWidth={18} />
        {data.map((d, i) => {
          const len = (d.value / total) * c;
          const el = (
            <circle
              key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={SERIES[i % SERIES.length]} strokeWidth={hov === i ? 22 : 18}
              strokeDasharray={`${Math.max(0, len - gap)} ${c}`} strokeDashoffset={-acc}
              onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)} style={{ transition: "stroke-width .15s", cursor: "default" }}
            />
          );
          acc += len;
          return el;
        })}
      </svg>
      <div className="donut-center">
        {hov !== null ? (
          <>
            <b className="tabular">{Math.round((data[hov].value / total) * 100)}%</b>
            <span className="xs muted">{data[hov].label}</span>
          </>
        ) : (
          center
        )}
      </div>
    </div>
  );
}

export function Funnel({ data }: { data: { label: string; value: number }[] }) {
  const first = data[0]?.value || 1;
  const steps = ["#4338F5", "#5C50F8", "#7D72FB", "#9A91FC", "#B2AAFD"];
  return (
    <div className="funnel">
      {data.map((d, i) => (
        <div key={d.label} className="funnel-row">
          <div className="row between small">
            <span className="semi">{d.label}</span>
            <span className="tabular"><b>{d.value}</b> <span className="muted">· {Math.round((d.value / first) * 100)}%</span></span>
          </div>
          <div className="funnel-track">
            <span style={{ width: `${(d.value / first) * 100}%`, background: steps[i % steps.length] }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Sparkline({ values, color = SERIES[0], w = 96, h = 30 }: { values: number[]; color?: string; w?: number; h?: number }) {
  if (values.length < 2) return null;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const X = (i: number) => (i / (values.length - 1)) * (w - 4) + 2;
  const Y = (v: number) => h - 3 - ((v - min) / (max - min || 1)) * (h - 6);
  const d = values.map((v, i) => `${i ? "L" : "M"}${X(i)},${Y(v)}`).join("");
  return (
    <svg width={w} height={h} aria-hidden="true">
      <path d={d} fill="none" stroke="#C6C1FF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={X(values.length - 1)} cy={Y(values[values.length - 1])} r={3.5} fill={color} stroke="#fff" strokeWidth={1.5} />
    </svg>
  );
}

export function useCountUp(target: number, ms = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}
