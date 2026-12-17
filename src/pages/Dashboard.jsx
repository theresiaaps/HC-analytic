
import React, { useMemo, useState } from 'react';
import Sidebar from '../partials/Sidebar';
import Header from '../partials/Header';
import { dashboardPAData } from '../data/dashboardPAData';

const MONTHS = [
  { value: 'Jan', label: 'January 2026' },
  { value: 'Feb', label: 'February 2026' },
  { value: 'Mar', label: 'March 2026' },
  { value: 'Apr', label: 'April 2026' },
  { value: 'May', label: 'May 2026' },
  { value: 'Jun', label: 'June 2026' },
  { value: 'Jul', label: 'July 2026' },
  { value: 'Aug', label: 'August 2026' },
  { value: 'Sep', label: 'September 2026' },
];

const COLORS = ['#6366F1', '#06B6D4', '#F59E0B', '#10B981', '#EC4899'];

const number = (value) =>
  new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(value ?? 0);

const decimal = (value) =>
  new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value ?? 0);

const percent = (value) => `${decimal(value)}%`;

// KPI Card
function KpiCard({ title, value, subtitle }) {
  return (
    <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-700 dark:bg-gray-800">
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
        {title}
      </p>

      <p className="mt-3 text-2xl font-bold text-gray-800 dark:text-white">
        {value}
      </p>

      <p className="mt-2 text-xs text-gray-400">
        {subtitle}
      </p>
    </div>
  );
}

// Section Card
function SectionCard({ title, subtitle, children }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white shadow-xs dark:border-gray-700 dark:bg-gray-800">
      <div className="border-b border-gray-100 px-5 py-4 dark:border-gray-700">
        <h2 className="font-semibold text-gray-800 dark:text-gray-100">
          {title}
        </h2>

        {subtitle && (
          <p className="mt-1 text-xs text-gray-500">
            {subtitle}
          </p>
        )}
      </div>

      <div className="p-5">
        {children}
      </div>
    </section>
  );
}

// Donut Chart
function DonutChart({ data = [] }) {
  const total = data.reduce(
    (sum, item) => sum + item.value,
    0
  );

  if (!total) {
    return (
      <p className="text-sm text-gray-500">
        Tidak ada data.
      </p>
    );
  }

  let angle = 0;

  const stops = data.map((item, index) => {
    const start = angle;
    angle += (item.value / total) * 100;

    return `${COLORS[index % COLORS.length]} ${start}% ${angle}%`;
  }).join(', ');

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div
        className="relative h-40 w-40 shrink-0 rounded-full"
        style={{
          background: `conic-gradient(${stops})`,
        }}
      >
        <div className="absolute inset-7 flex flex-col items-center justify-center rounded-full bg-white dark:bg-gray-800">
          <span className="text-xs text-gray-500">
            Total
          </span>

          <span className="text-xl font-bold text-gray-800 dark:text-white">
            {number(total)}
          </span>
        </div>
      </div>

      <div className="w-full space-y-3">
        {data.map((item, index) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="h-3 w-3 shrink-0 rounded-sm"
                style={{
                  backgroundColor: COLORS[index % COLORS.length],
                }}
              />

              <span className="truncate text-sm text-gray-600 dark:text-gray-300">
                {item.name}
              </span>
            </div>

            <div className="shrink-0 text-right">
              <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                {number(item.value)}
              </span>

              <span className="ml-2 text-xs text-gray-400">
                {percent((item.value / total) * 100)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Bar Chart
function BarChart({ data = [] }) {
  const max = Math.max(
    ...data.map((item) => item.value),
    1
  );

  return (
    <div className="space-y-5">
      {data.map((item, index) => (
        <div key={item.name}>
          <div className="mb-2 flex items-start justify-between gap-3">
            <span className="text-sm text-gray-600 dark:text-gray-300">
              {item.name}
            </span>

            <span className="shrink-0 text-sm font-semibold text-gray-800 dark:text-gray-100">
              {number(item.value)}
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
            <div
              className="h-full rounded-full"
              style={{
                width: `${(item.value / max) * 100}%`,
                backgroundColor: COLORS[index % COLORS.length],
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// Headcount Trend
function HeadcountTrend({ data = [], selectedMonth }) {
  const width = 760;
  const height = 250;
  const padX = 48;
  const padTop = 30;
  const padBottom = 38;

  const values = data.map((item) => item.total);

  const min = Math.min(...values) - 300;
  const max = Math.max(...values) + 300;

  const chartHeight = height - padTop - padBottom;

  const points = data.map((item, index) => {
    const x =
      padX +
      (index * (width - padX * 2)) /
        Math.max(data.length - 1, 1);

    const y =
      padTop + ((max - item.total) / (max - min)) * chartHeight;

    return {
      ...item,
      x,
      y,
    };
  });

  const path = points
    .map((point, index) =>
      `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    )
    .join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[520px]"
        role="img"
        aria-label="Monthly headcount trend"
      >
        {[0, 1, 2, 3].map((line) => {
          const y = padTop + (line * chartHeight) / 3;

          return (
            <line
              key={line}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="currentColor"
              opacity="0.12"
              strokeDasharray="4 4"
            />
          );
        })}

        <path
          d={path}
          fill="none"
          stroke="#6366F1"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((point) => {
          const active = selectedMonth === point.month;

          return (
            <g key={point.month}>
              <circle
                cx={point.x}
                cy={point.y}
                r={active ? 7 : 4}
                fill={active ? '#F59E0B' : '#6366F1'}
                stroke="white"
                strokeWidth="2"
              />

              {active && (
                <text
                  x={point.x}
                  y={point.y - 14}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="bold"
                  fill="currentColor"
                >
                  {number(point.total)}
                </text>
              )}

              <text
                x={point.x}
                y={height - 10}
                textAnchor="middle"
                fontSize="12"
                fill="currentColor"
              >
                {point.month}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// Main Dashboard
export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('Sep');

  const data = dashboardPAData;
  const isAll = selectedMonth === 'All';

  // Composition berdasarkan periode
  const composition = isAll
    ? data.allPeriod
    : data.monthlyBreakdown[selectedMonth];

  // Permanent All Period diambil dari data status
  const permanentAllPeriod =
    data.allPeriod.status?.find(
      (item) => item.name === 'Permanent'
    )?.value ?? data.allPeriod.permanent ?? 0;

  // KPI berdasarkan periode
  
const metrics = isAll
  ? {
      total: Number(data.allPeriod?.total ?? 21162),

      age: Number(
        data.allPeriod?.averageAge ??
        data.allPeriodKPI?.age ??
        34.6795
      ),

      tenure: Number(
        data.allPeriod?.averageTenure ??
        data.allPeriodKPI?.tenure ??
        6.9694
      ),

      permanent: Number(
        data.allPeriod?.permanent ??
        data.allPeriod?.status?.find(
          (item) => item.name === 'Permanent'
        )?.value ??
        10159
      ),
    }
  : {
      total: Number(data.monthlyKPI[selectedMonth]?.total ?? 0),
      age: Number(data.monthlyKPI[selectedMonth]?.age ?? 0),
      tenure: Number(data.monthlyKPI[selectedMonth]?.tenure ?? 0),
      permanent: Number(data.monthlyKPI[selectedMonth]?.permanent ?? 0),
    };


  // Growth dibanding Januari
  const januaryHeadcount = data.monthlyKPI.Jan.total;

  const growth =
    januaryHeadcount > 0
      ? ((metrics.total / januaryHeadcount) - 1) * 100
      : 0;

  // Permanent Employee Percentage
  const permanentShare =
    metrics.total > 0
      ? (metrics.permanent / metrics.total) * 100
      : 0;

  const periodLabel = isAll
    ? 'All Period'
    : `${selectedMonth} 2026`;

  // KPI Cards
  const kpis = useMemo(
    () => [
      {
        title: 'Total Employee',
        value: number(metrics.total),
        subtitle: periodLabel,
      },
      {
        title: 'Employee Growth vs January',
        value: percent(growth),
        subtitle: 'Perubahan dibanding headcount Januari',
      },
      {
        title: 'Average Age',
        value: `${decimal(metrics.age)} tahun`,
        subtitle: 'Usia pada tanggal snapshot',
      },
      {
        title: 'Average Tenure',
        value: `${decimal(metrics.tenure)} tahun`,
        subtitle: 'Rata-rata masa kerja',
      },
      {
        title: 'Permanent Employee %',
        value: percent(permanentShare),
        subtitle: 'Permanent / Total Employee',
      },
    ],
    [metrics, periodLabel, growth, permanentShare]
  );

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100 dark:bg-gray-900">

      {/* Sidebar */}
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Content Area */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-y-auto overflow-x-hidden">

        {/* Header */}
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        <main className="grow">
          <div className="mx-auto w-full max-w-9xl px-4 py-8 sm:px-6 lg:px-8">

            {/* Dashboard Title and Filter */}
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white md:text-3xl">
                  Dashboard PA
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                  Human Capital Overview | Januari–September 2026
                </p>
              </div>

              <div className="w-full sm:w-56">
                <label
                  htmlFor="period-filter"
                  className="mb-2 block text-sm font-medium text-gray-600 dark:text-gray-300"
                >
                  Periode
                </label>

                <select
                  id="period-filter"
                  value={selectedMonth}
                  onChange={(event) =>
                    setSelectedMonth(event.target.value)
                  }
                  className="form-select w-full rounded-lg border-gray-300 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                >
                  <option value="All">All Period</option>

                  {MONTHS.map((month) => (
                    <option
                      key={month.value}
                      value={month.value}
                    >
                      {month.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {/* Observation Note */}
            <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20">
              <p className="mb-1 text-sm font-semibold text-blue-900 dark:text-blue-200">
                Catatan Observasi
              </p>

              <p className="text-sm leading-relaxed text-blue-800 dark:text-blue-300">
                Data pada dashboard ini mencakup karyawan yang masuk
                dalam populasi observasi, yaitu karyawan yang memenuhi
                kriteria dan layak untuk melakukan pengisian PA
                (Performance Appraisal).
              </p>
            </div>
            {/* KPI Cards */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
              {kpis.map((item) => (
                <KpiCard
                  key={item.title}
                  {...item}
                />
              ))}
            </div>

            {/* Headcount Trend */}
            <div className="mb-6">
              <SectionCard
                title="Monthly Headcount Trend"
                subtitle="Jumlah karyawan per snapshot bulanan."
              >
                <HeadcountTrend
                  data={data.monthlyData}
                  selectedMonth={isAll ? null : selectedMonth}
                />
              </SectionCard>
            </div>

            {/* Employee Composition */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

              <SectionCard
                title="Employee by Generation"
                subtitle={`Komposisi generasi | ${periodLabel}`}
              >
                <DonutChart
                  data={composition.generation}
                />
              </SectionCard>

              <SectionCard
                title="Employment Status Composition"
                subtitle={`Status karyawan | ${periodLabel}`}
              >
                <DonutChart
                  data={composition.status}
                />
              </SectionCard>

              <div className="xl:col-span-2">
                <SectionCard
                  title="Employee by Directorate"
                  subtitle={`Jumlah karyawan per direktorat | ${periodLabel}`}
                >
                  <BarChart
                    data={composition.directorate}
                  />
                </SectionCard>
              </div>

            </div>

            {/* Methodology */}
            <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800">
              <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                Catatan metodologi: data yang digunakan adalah distinct NIP pada bulan terpilih. All Period menggunakan
                distinct NIP sepanjang Januari–September 2026 untuk
                Total Employee. Komposisi All Period dihitung sebagai
                distinct NIP pada masing-masing kategori.
                </p>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
