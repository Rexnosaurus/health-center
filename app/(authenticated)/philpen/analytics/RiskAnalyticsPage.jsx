'use client';

/**
 * Risk Assessment Analytics page
 * Next.js (App Router) + Supabase + Chart.js + Tailwind
 *
 * Install:   npm i @supabase/supabase-js chart.js react-chartjs-2
 * Env vars:  NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY
 * Usage:     app/analytics/page.jsx  ->  export { default } from '@/components/RiskAnalyticsPage';
 *
 * NOTE: your screenshots truncate several column names (e.g. "hyperte…", "high_ch…").
 * I guessed the full names in COLS below. If a query errors with "column does not exist",
 * fix the name in that one place.
 *
 * NOTE: patients.first_name / birth_date / sex etc. are `bytea` (looks encrypted), so they
 * can't be charted with plain supabase-js selects. This page only uses patients.date_registered.
 */

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */

const supabase = createClient();

// Column names in risk_assessments. Edit here if any guess is wrong.
const COLS = {
  id: 'assessment_id',
  patient: 'patient_id',
  date: 'assessment_date',
  weight: 'weight_kg',
  height: 'height_cm',
  bmi: 'bmi',
  personalHx: 'personal_hx_heart_attack_stroke',
  familyHx: 'family_hx_heart_attack_stroke',
  hypertension: 'hypertension',
  hypertensionMeds: 'hypertension_on_meds',
  diabetes: 'diabetes',
  diabetesMeds: 'diabetes_on_meds',
  cholesterol: 'high_cholesterol',
  cholesterolMeds: 'cholesterol_on_meds',
  smoking: 'currently_smoking',
  smokingDuration: 'smoking_duration',
  formerSmoker: 'former_smoker',
  alcohol: 'heavy_alcohol',
  exercises: 'exercises',
  exerciseFreq: 'exercise_frequency',
  diet: 'balanced_diet',
  sleep: 'sleeps_6_hours',
  risk: 'cardiovascular_risk_factors',
};

// Chart colours (Chart.js needs raw values, so these live in JS)
const C = {
  ink: '#17323a',
  teal: '#1f7a7a',
  tealSoft: '#8fc1bd',
  amber: '#d9a441',
  red: '#c4493d',
  green: '#5b9a6b',
  slate: '#8a9aa0',
  line: '#e3e8e8',
};

const PAGE_SIZE = 1000; // Supabase returns max 1000 rows per request

/* ------------------------------------------------------------------ */
/* Data helpers                                                        */
/* ------------------------------------------------------------------ */

async function fetchAll(table, columns, orderBy) {
  const rows = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from(table)
      .select(columns)
      .order(orderBy, { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(...data);
    if (data.length < PAGE_SIZE) break;
  }
  return rows;
}

const isYes = (v) => ['yes', 'true', 'y'].includes(String(v ?? '').toLowerCase());
const isNo = (v) => ['no', 'false', 'n'].includes(String(v ?? '').toLowerCase());

const pct = (n, d) => (d ? Math.round((n / d) * 1000) / 10 : 0);

const monthKey = (d) => String(d).slice(0, 7); // YYYY-MM
const monthLabel = (k) => {
  const [y, m] = k.split('-');
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('en', {
    month: 'short',
    year: '2-digit',
  });
};

function countBy(rows, fn) {
  const out = {};
  rows.forEach((r) => {
    const k = fn(r);
    if (k === null || k === undefined || k === '') return;
    out[k] = (out[k] || 0) + 1;
  });
  return out;
}

function getBmi(r) {
  const direct = Number(r[COLS.bmi]);
  if (direct > 0) return direct;
  const w = Number(r[COLS.weight]);
  const h = Number(r[COLS.height]) / 100;
  return w > 0 && h > 0 ? w / (h * h) : null;
}

function bmiCategory(b) {
  if (b === null) return null;
  if (b < 18.5) return 'Underweight';
  if (b < 25) return 'Normal';
  if (b < 30) return 'Overweight';
  return 'Obese';
}

const humanize = (s) =>
  String(s)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

function riskColor(label) {
  const l = String(label).toLowerCase();
  if (l.includes('high') || l.includes('severe')) return C.red;
  if (l.includes('mod') || l.includes('medium') || l.includes('inter')) return C.amber;
  if (l.includes('low') || l.includes('normal')) return C.green;
  return C.slate;
}

// Keep only the most recent assessment for each patient
function latestPerPatient(rows) {
  const map = new Map();
  rows.forEach((r) => {
    const cur = map.get(r[COLS.patient]);
    if (!cur || String(r[COLS.date]) >= String(cur[COLS.date])) map.set(r[COLS.patient], r);
  });
  return [...map.values()];
}

/* ------------------------------------------------------------------ */
/* Chart option presets                                                */
/* ------------------------------------------------------------------ */

const font = { family: 'inherit', size: 12 };
const baseScales = {
  x: { grid: { display: false }, ticks: { color: C.ink, font } },
  y: {
    beginAtZero: true,
    grid: { color: C.line },
    ticks: { color: C.slate, font, precision: 0 },
    border: { display: false },
  },
};
const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: { backgroundColor: C.ink, titleFont: font, bodyFont: font, padding: 10 },
  },
  scales: baseScales,
};
const legendBottom = {
  ...baseOptions.plugins,
  legend: {
    display: true,
    position: 'bottom',
    labels: { color: C.ink, font, boxWidth: 12, boxHeight: 12, padding: 14 },
  },
};
const horizontal = { ...baseOptions, indexAxis: 'y' };

/* ------------------------------------------------------------------ */
/* UI pieces                                                           */
/* ------------------------------------------------------------------ */

function Card({ title, note, children, wide, height = 280 }) {
  return (
    <section
      className={`min-w-0 rounded-xl border border-[#e3e8e8] bg-white px-5 pb-5 pt-[18px] ${
        wide ? 'lg:col-span-2' : ''
      }`}
    >
      <h3 className="text-base font-semibold text-[#17323a]">{title}</h3>
      {note && <p className="mt-1 text-xs text-[#8a9aa0]">{note}</p>}
      <div className="relative mt-3.5" style={{ height }}>
        {children}
      </div>
    </section>
  );
}

function Stat({ label, value, sub }) {
  return (
    <div className="flex flex-col rounded-xl border border-[#e3e8e8] bg-white px-5 py-[18px]">
      <span className="text-3xl font-semibold leading-tight tabular-nums text-[#17323a]">
        {value}
      </span>
      <span className="mt-1.5 text-sm text-[#17323a]">{label}</span>
      {sub && <span className="mt-0.5 text-xs text-[#8a9aa0]">{sub}</span>}
    </div>
  );
}

function Segmented({ value, onChange, options }) {
  return (
    <div className="inline-flex rounded-lg border border-[#e3e8e8] bg-white p-[3px]" role="group">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-md px-3 py-1.5 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1f7a7a] ${
            value === o.value ? 'bg-[#17323a] text-white' : 'text-[#17323a] hover:bg-slate-100'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Empty() {
  return (
    <p className="flex h-full items-center justify-center text-sm text-[#8a9aa0]">
      No data for this selection.
    </p>
  );
}

/**
 * The outer div owns the background and is always full width and at least the
 * full viewport height, so the colour never stops at the content column.
 * The inner div just constrains the content width.
 */
function PageShell({ children, controls }) {
  return (
    <div className="min-h-screen w-full bg-slate-50">
      <main className="mx-auto w-full max-w-6xl px-5 pb-16 pt-8 text-[#17323a]">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Risk assessment analytics</h1>
            <p className="mt-1 text-sm text-[#8a9aa0]">
              Cardiovascular risk, conditions and lifestyle across your patients.
            </p>
          </div>
          {controls && <div className="flex flex-wrap gap-2.5">{controls}</div>}
        </header>
        {children}
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function RiskAnalyticsPage() {
  const [assessments, setAssessments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [range, setRange] = useState('all'); // all | 12m | 90d | 30d
  const [scope, setScope] = useState('latest'); // latest | all

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const cols = Object.values(COLS).join(',');
        const [a, p] = await Promise.all([
          fetchAll('risk_assessments', cols, COLS.id),
          fetchAll('patients', 'patient_id,date_registered', 'patient_id'),
        ]);
        if (!cancelled) {
          setAssessments(a);
          setPatients(p);
        }
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------- filtering ---------- */
  const inRange = useMemo(() => {
    if (range === 'all') return assessments;
    const days = { '30d': 30, '90d': 90, '12m': 365 }[range];
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const iso = cutoff.toISOString().slice(0, 10);
    return assessments.filter((r) => String(r[COLS.date]) >= iso);
  }, [assessments, range]);

  const rows = useMemo(
    () => (scope === 'latest' ? latestPerPatient(inRange) : inRange),
    [inRange, scope]
  );

  /* ---------- aggregates ---------- */
  const m = useMemo(() => {
    const n = rows.length;

    // KPIs
    const bmis = rows.map(getBmi).filter((b) => b !== null);
    const avgBmi = bmis.length ? bmis.reduce((a, b) => a + b, 0) / bmis.length : null;
    const highRisk = rows.filter((r) => String(r[COLS.risk] ?? '').toLowerCase().includes('high')).length;
    const smokers = rows.filter((r) => isYes(r[COLS.smoking])).length;

    // Assessments over time (all rows in range, not deduped)
    const byMonth = countBy(inRange, (r) => (r[COLS.date] ? monthKey(r[COLS.date]) : null));
    const monthKeys = Object.keys(byMonth).sort();

    // Patient registrations by month
    const regByMonth = countBy(patients, (p) => (p.date_registered ? monthKey(p.date_registered) : null));
    const regKeys = Object.keys(regByMonth).sort();

    // Risk category
    const riskCounts = countBy(rows, (r) => r[COLS.risk]);
    const riskLabels = Object.keys(riskCounts);

    // BMI categories
    const bmiOrder = ['Underweight', 'Normal', 'Overweight', 'Obese'];
    const bmiCounts = countBy(rows, (r) => bmiCategory(getBmi(r)));

    // Condition prevalence
    const conditions = [
      ['Hypertension', COLS.hypertension],
      ['Diabetes', COLS.diabetes],
      ['High cholesterol', COLS.cholesterol],
      ['Personal heart history', COLS.personalHx],
      ['Family heart history', COLS.familyHx],
    ].map(([label, col]) => ({ label, value: pct(rows.filter((r) => isYes(r[col])).length, n) }));

    // Treatment gap: among people with the condition, on meds vs not
    const meds = [
      ['Hypertension', COLS.hypertension, COLS.hypertensionMeds],
      ['Diabetes', COLS.diabetes, COLS.diabetesMeds],
      ['High cholesterol', COLS.cholesterol, COLS.cholesterolMeds],
    ].map(([label, cond, med]) => {
      const has = rows.filter((r) => isYes(r[cond]));
      return {
        label,
        on: has.filter((r) => isYes(r[med])).length,
        off: has.filter((r) => !isYes(r[med])).length,
      };
    });

    // Lifestyle: % answering yes
    const lifestyle = [
      ['Currently smoking', COLS.smoking, true],
      ['Former smoker', COLS.formerSmoker, true],
      ['Heavy alcohol', COLS.alcohol, true],
      ['Exercises', COLS.exercises, false],
      ['Balanced diet', COLS.diet, false],
      ['Sleeps 6+ hours', COLS.sleep, false],
    ].map(([label, col, bad]) => ({
      label,
      bad,
      value: pct(rows.filter((r) => isYes(r[col])).length, n),
    }));

    // Smoking duration (current smokers) & exercise frequency (exercisers)
    const smokeDur = countBy(
      rows.filter((r) => isYes(r[COLS.smoking])),
      (r) => r[COLS.smokingDuration]
    );
    const exFreq = countBy(
      rows.filter((r) => isYes(r[COLS.exercises])),
      (r) => r[COLS.exerciseFreq]
    );

    // Risk factor load: how many of these flags apply per person
    const flags = [
      (r) => isYes(r[COLS.hypertension]),
      (r) => isYes(r[COLS.diabetes]),
      (r) => isYes(r[COLS.cholesterol]),
      (r) => isYes(r[COLS.personalHx]),
      (r) => isYes(r[COLS.familyHx]),
      (r) => isYes(r[COLS.smoking]),
      (r) => isYes(r[COLS.alcohol]),
      (r) => isNo(r[COLS.exercises]),
      (r) => isNo(r[COLS.diet]),
      (r) => isNo(r[COLS.sleep]),
    ];
    const loadCounts = {};
    rows.forEach((r) => {
      const k = flags.filter((f) => f(r)).length;
      loadCounts[k] = (loadCounts[k] || 0) + 1;
    });
    const maxLoad = Math.max(0, ...Object.keys(loadCounts).map(Number));

    // Average BMI per risk category
    const bmiByRisk = riskLabels.map((l) => {
      const vals = rows.filter((r) => r[COLS.risk] === l).map(getBmi).filter((b) => b !== null);
      return vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : 0;
    });

    return {
      n, avgBmi, highRisk, smokers,
      monthKeys, byMonth, regKeys, regByMonth,
      riskCounts, riskLabels, bmiOrder, bmiCounts,
      conditions, meds, lifestyle, smokeDur, exFreq,
      loadCounts, maxLoad, bmiByRisk,
    };
  }, [rows, inRange, patients]);

  /* ---------- states ---------- */
  if (loading)
    return (
      <PageShell>
        <p className="py-12 text-center text-[#8a9aa0]">Loading analytics…</p>
      </PageShell>
    );
  if (error)
    return (
      <PageShell>
        <p className="py-12 text-center text-[#c4493d]">Could not load data. {error}</p>
      </PageShell>
    );
  if (!assessments.length)
    return (
      <PageShell>
        <p className="py-12 text-center text-[#8a9aa0]">
          No risk assessments yet. Charts will appear after the first one is saved.
        </p>
      </PageShell>
    );

  /* ---------- chart data ---------- */
  const timeData = {
    labels: m.monthKeys.map(monthLabel),
    datasets: [
      {
        data: m.monthKeys.map((k) => m.byMonth[k]),
        borderColor: C.teal,
        backgroundColor: 'rgba(31,122,122,0.12)',
        fill: true,
        tension: 0.3,
        pointRadius: 3,
        pointBackgroundColor: C.teal,
      },
    ],
  };

  const regData = {
    labels: m.regKeys.map(monthLabel),
    datasets: [{ data: m.regKeys.map((k) => m.regByMonth[k]), backgroundColor: C.tealSoft, borderRadius: 4 }],
  };

  const riskData = {
    labels: m.riskLabels.map(humanize),
    datasets: [
      {
        data: m.riskLabels.map((l) => m.riskCounts[l]),
        backgroundColor: m.riskLabels.map(riskColor),
        borderWidth: 2,
        borderColor: '#fff',
      },
    ],
  };

  const bmiData = {
    labels: m.bmiOrder,
    datasets: [
      {
        data: m.bmiOrder.map((k) => m.bmiCounts[k] || 0),
        backgroundColor: [C.slate, C.green, C.amber, C.red],
        borderRadius: 4,
      },
    ],
  };

  const condData = {
    labels: m.conditions.map((c) => c.label),
    datasets: [{ data: m.conditions.map((c) => c.value), backgroundColor: C.teal, borderRadius: 4 }],
  };

  const medsData = {
    labels: m.meds.map((x) => x.label),
    datasets: [
      { label: 'On medication', data: m.meds.map((x) => x.on), backgroundColor: C.green, borderRadius: 4 },
      { label: 'Not on medication', data: m.meds.map((x) => x.off), backgroundColor: C.red, borderRadius: 4 },
    ],
  };

  const lifeData = {
    labels: m.lifestyle.map((l) => l.label),
    datasets: [
      {
        data: m.lifestyle.map((l) => l.value),
        backgroundColor: m.lifestyle.map((l) => (l.bad ? C.red : C.green)),
        borderRadius: 4,
      },
    ],
  };

  const palette = [C.teal, C.tealSoft, C.amber, C.red, C.slate, C.green, C.ink];
  const donut = (obj) => {
    const keys = Object.keys(obj);
    return {
      labels: keys.map(humanize),
      datasets: [
        {
          data: keys.map((k) => obj[k]),
          backgroundColor: keys.map((_, i) => palette[i % palette.length]),
          borderWidth: 2,
          borderColor: '#fff',
        },
      ],
    };
  };

  const loadKeys = Array.from({ length: m.maxLoad + 1 }, (_, i) => i);
  const loadData = {
    labels: loadKeys.map(String),
    datasets: [
      {
        data: loadKeys.map((k) => m.loadCounts[k] || 0),
        backgroundColor: loadKeys.map((k) => (k >= 5 ? C.red : k >= 3 ? C.amber : C.green)),
        borderRadius: 4,
      },
    ],
  };

  const bmiRiskData = {
    labels: m.riskLabels.map(humanize),
    datasets: [{ data: m.bmiByRisk, backgroundColor: m.riskLabels.map(riskColor), borderRadius: 4 }],
  };

  const percentAxis = { ...baseScales, y: { ...baseScales.y, max: 100, ticks: { ...baseScales.y.ticks, callback: (v) => `${v}%` } } };
  const percentHoriz = {
    ...horizontal,
    scales: {
      x: { ...baseScales.y, max: 100, ticks: { ...baseScales.y.ticks, callback: (v) => `${v}%` } },
      y: { ...baseScales.x, ticks: { color: C.ink, font } },
    },
    plugins: {
      ...baseOptions.plugins,
      tooltip: { ...baseOptions.plugins.tooltip, callbacks: { label: (ctx) => ` ${ctx.parsed.x}%` } },
    },
  };
  const percentBar = {
    ...baseOptions,
    scales: percentAxis,
    plugins: {
      ...baseOptions.plugins,
      tooltip: { ...baseOptions.plugins.tooltip, callbacks: { label: (ctx) => ` ${ctx.parsed.y}%` } },
    },
  };
  const stackedHoriz = {
    ...horizontal,
    plugins: legendBottom,
    scales: {
      x: { ...baseScales.y, stacked: true },
      y: { ...baseScales.x, stacked: true },
    },
  };
  const doughnutOpts = { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: legendBottom };

  const hasData = (obj) => Object.keys(obj).length > 0;

  return (
    <PageShell
      controls={
        <>
          <Segmented
            value={range}
            onChange={setRange}
            options={[
              { value: 'all', label: 'All time' },
              { value: '12m', label: '12 months' },
              { value: '90d', label: '90 days' },
              { value: '30d', label: '30 days' },
            ]}
          />
          <Segmented
            value={scope}
            onChange={setScope}
            options={[
              { value: 'latest', label: 'Latest per patient' },
              { value: 'all', label: 'All assessments' },
            ]}
          />
        </>
      }
    >
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="Assessments" value={assessments.length.toLocaleString()} sub={`${inRange.length.toLocaleString()} in range`} />
        <Stat label="Patients assessed" value={new Set(inRange.map((r) => r[COLS.patient])).size.toLocaleString()} sub={`${patients.length.toLocaleString()} registered`} />
        <Stat label="Average BMI" value={m.avgBmi ? m.avgBmi.toFixed(1) : '–'} />
        <Stat label="High cardiovascular risk" value={`${pct(m.highRisk, m.n)}%`} sub={`${m.highRisk} of ${m.n}`} />
        <Stat label="Current smokers" value={`${pct(m.smokers, m.n)}%`} sub={`${m.smokers} of ${m.n}`} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Assessments completed per month" wide height={260}>
          <Line data={timeData} options={baseOptions} />
        </Card>

        <Card title="Cardiovascular risk level" note="Share of patients in each category" height={300}>
          {hasData(m.riskCounts) ? <Doughnut data={riskData} options={doughnutOpts} /> : <Empty />}
        </Card>

        <Card title="Number of risk factors per patient" note="Conditions, smoking, alcohol, inactivity, poor diet, short sleep" height={300}>
          <Bar data={loadData} options={baseOptions} />
        </Card>

        <Card title="Existing conditions" note="% of patients reporting each" height={300}>
          <Bar data={condData} options={percentHoriz} />
        </Card>

        <Card title="Medication use among patients with the condition" note="Patients not on medication may need follow-up" height={300}>
          <Bar data={medsData} options={stackedHoriz} />
        </Card>

        <Card title="BMI categories" height={280}>
          <Bar data={bmiData} options={baseOptions} />
        </Card>

        <Card title="Average BMI by risk level" height={280}>
          {hasData(m.riskCounts) ? <Bar data={bmiRiskData} options={baseOptions} /> : <Empty />}
        </Card>

        <Card title="Lifestyle" note="% answering yes. Red bars are risk behaviours; green bars are protective." wide height={280}>
          <Bar data={lifeData} options={percentBar} />
        </Card>

        <Card title="How long current smokers have smoked" height={280}>
          {hasData(m.smokeDur) ? <Doughnut data={donut(m.smokeDur)} options={doughnutOpts} /> : <Empty />}
        </Card>

        <Card title="How often patients exercise" note="Patients who said they exercise" height={280}>
          {hasData(m.exFreq) ? <Doughnut data={donut(m.exFreq)} options={doughnutOpts} /> : <Empty />}
        </Card>

        <Card title="New patient registrations per month" wide height={240}>
          {hasData(m.regByMonth) ? <Bar data={regData} options={baseOptions} /> : <Empty />}
        </Card>
      </div>
    </PageShell>
  );
}
