import React, { useMemo, useState } from 'react';
import Sidebar from '../partials/Sidebar';
import Header from '../partials/Header';
import {
  annualFinancing,
  netProfitRanking,
  operatingComparison,
  financials,
  balanceSheet,
  dataNotes,
} from '../data/dashboardPeersData';

const fmt = (value, digits = 2) => value == null ? '—' : new Intl.NumberFormat('id-ID', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
const fmtInt = (value) => value == null ? '—' : new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value);
const pct = (value) => value == null ? '—' : `${fmt(value * 100, 2)}%`;
const moneyMillion = (value) => value == null ? '—' : `Rp ${fmt(value, 0)} jt`;
const moneyPerEmployee = (value) => value == null ? '—' : `Rp ${fmt(value / 1e6, 1)} jt`;

function Kpi({ label, value, note }) {
  return <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-700 dark:bg-gray-800">
    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
    <p className="mt-3 text-2xl font-bold text-gray-800 dark:text-white">{value}</p>
    <p className="mt-2 text-xs text-gray-400">{note}</p>
  </div>;
}

function Panel({ title, subtitle, children }) {
  return <section className="rounded-xl border border-gray-200 bg-white shadow-xs dark:border-gray-700 dark:bg-gray-800">
    <div className="border-b border-gray-100 px-5 py-4 dark:border-gray-700">
      <h2 className="font-semibold text-gray-800 dark:text-gray-100">{title}</h2>
      {subtitle && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{subtitle}</p>}
    </div>
    <div className="p-5">{children}</div>
  </section>;
}

function RankingBars({ data, valueKey, suffix = '', decimals = 2, negative = false }) {
  const max = Math.max(...data.map((d) => Math.abs(d[valueKey] || 0)), 1);
  return <div className="space-y-4">
    {data.map((item, index) => {
      const value = item[valueKey] || 0;
      const isAdira = item.company.toUpperCase().includes('ADIRA');
      return <div key={item.company}>
        <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
          <span className={`font-medium ${isAdira ? 'text-violet-700 dark:text-violet-300' : 'text-gray-600 dark:text-gray-300'}`}>{index + 1}. {item.company}</span>
          <span className="font-semibold tabular-nums text-gray-800 dark:text-gray-100">{fmt(value, decimals)}{suffix}</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
          <div className={`h-full rounded-full ${isAdira ? 'bg-violet-500' : 'bg-sky-500'}`} style={{ width: `${Math.max(0, Math.abs(value) / max * 100)}%` }} />
        </div>
      </div>;
    })}
    {negative && <p className="pt-1 text-xs text-gray-400">Nilai negatif ditampilkan berdasarkan besar absolut batang; angka aslinya tetap ditampilkan di label.</p>}
  </div>;
}

function DataTable({ headers, rows, right = [] }) {
  return <div className="overflow-x-auto">
    <table className="min-w-full divide-y divide-gray-200 text-sm dark:divide-gray-700">
      <thead><tr>{headers.map((h, i) => <th key={h} className={`whitespace-nowrap px-3 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 ${i && right.includes(i) ? 'text-right' : 'text-left'}`}>{h}</th>)}</tr></thead>
      <tbody className="divide-y divide-gray-100 dark:divide-gray-700">{rows.map((row, ri) => <tr key={ri} className={row.highlight ? 'bg-violet-50/70 dark:bg-violet-900/10' : ''}>{row.cells.map((cell, ci) => <td key={ci} className={`whitespace-nowrap px-3 py-3 ${ci && right.includes(ci) ? 'text-right tabular-nums' : 'text-left'} ${row.highlight ? 'font-semibold text-gray-800 dark:text-gray-100' : 'text-gray-600 dark:text-gray-300'}`}>{cell}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

export default function DashboardPeers() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [year, setYear] = useState('2025');
  const selectedYear = Number(year);
  const yearData = useMemo(() => financials.filter((d) => d.year === selectedYear), [selectedYear]);
  const adira = yearData.find((d) => d.company === 'Adira Finance');
  const bca = yearData.find((d) => d.company === 'BCA Finance');
  const fif = yearData.find((d) => d.company === 'FIFGROUP');
  const adiraRankAF = annualFinancing.findIndex((d) => d.company === 'ADIRA') + 1;
  const adiraRankNPAT = netProfitRanking.findIndex((d) => d.company === 'ADIRA') + 1;
  const ratioRows = [
    { label: 'Total Expense Ratio', key: 'expenseRatio' },
    { label: 'Net Profit Margin', key: 'npm' },
    { label: 'G&A Ratio', key: 'gaRatio' },
    { label: 'Finance Cost Ratio', key: 'financeCostRatio' },
    { label: 'Salary & Benefits Ratio', key: 'salaryRatio' },
  ];
  const companyRows = [adira, fif, bca].filter(Boolean).map((d) => ({
    highlight: d.company === 'Adira Finance',
    cells: [d.company, pct(d.expenseRatio), pct(d.npm), pct(d.gaRatio), pct(d.financeCostRatio), pct(d.salaryRatio)],
  }));
  const financialRows = yearData.map((d) => ({
    highlight: d.company === 'Adira Finance',
    cells: [d.company, moneyMillion(d.income), moneyMillion(d.expenses), moneyMillion(d.pbt), moneyMillion(d.netIncome)],
  }));
  const balanceRows = balanceSheet.filter((d) => d.year === selectedYear).map((d) => ({
    highlight: d.company === 'Adira Finance',
    cells: [d.company, moneyMillion(d.assets), moneyMillion(d.receivables), moneyMillion(d.liabilities), moneyMillion(d.equity)],
  }));
  const comparisonRows = operatingComparison.map((d) => ({
    highlight: d.company === 'ADIRA',
    cells: [d.company, fmt(d.af, 0), fmt(d.npat, 3), fmtInt(d.employees), moneyPerEmployee(d.afPerEmployee), moneyPerEmployee(d.npatPerEmployee)],
  }));

  return <div className="flex h-screen overflow-hidden bg-gray-100 dark:bg-gray-900">
    <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
    <div className="relative flex min-w-0 flex-1 flex-col overflow-y-auto overflow-x-hidden">
      <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <main className="grow">
        <div className="mx-auto w-full max-w-9xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div><h1 className="text-2xl font-bold text-gray-800 dark:text-white md:text-3xl">Adira vs Peers</h1><p className="mt-2 text-sm text-gray-500">Financial & Productivity Benchmark | FY 2024–2025</p></div>
            <div className="w-full sm:w-44"><label htmlFor="peer-year" className="mb-2 block text-sm font-medium text-gray-600 dark:text-gray-300">Tahun laporan</label><select id="peer-year" value={year} onChange={(e) => setYear(e.target.value)} className="form-select w-full rounded-lg border-gray-300 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"><option value="2025">2025</option><option value="2024">2024</option></select></div>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi label="Annual Financing Adira" value="Rp 43,2 T" note={`Peringkat ${adiraRankAF} dari 8 perusahaan | data ranking 2025`} />
            <Kpi label="Net Profit After Tax" value="Rp 1,545 T" note={`Peringkat ${adiraRankNPAT} dari 8 perusahaan | data ranking 2025`} />
            <Kpi label="Total Expense Ratio" value={pct(adira?.expenseRatio)} note={`Adira Finance | ${selectedYear}`} />
            <Kpi label="Net Profit Margin" value={pct(adira?.npm)} note={`Adira Finance | ${selectedYear}`} />
          </div>

          <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Panel title="Annual Financing Ranking 2025" subtitle="Perbandingan total annual financing (Rp triliun), sesuai file ranking sumber.">
              <RankingBars data={annualFinancing} valueKey="af" suffix=" T" decimals={0} />
              <div className="mt-5 border-t border-gray-100 pt-4 dark:border-gray-700"><p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300"><strong>Insight:</strong> Adira berada di peringkat 2 dengan AF 43, unggul atas BCA Finance (33), tetapi masih di bawah FIF (49).</p></div>
            </Panel>
            <Panel title="Net Profit Ranking 2025" subtitle="NPAT dalam Rp triliun; urutan mengikuti ranking pada data sumber.">
              <RankingBars data={netProfitRanking} valueKey="npat" suffix=" T" decimals={3} negative />
              <div className="mt-5 border-t border-gray-100 pt-4 dark:border-gray-700"><p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300"><strong>Insight:</strong> Adira berada di peringkat 4 dengan NPAT Rp 1,545 triliun, di bawah FIF, BCA Finance, dan BFI.</p></div>
            </Panel>
          </div>

          <div className="mb-8"><Panel title={`Perbandingan Rasio Keuangan ${selectedYear}`} subtitle="Adira Finance, FIFGROUP, dan BCA Finance. Tanda — berarti data tidak tersedia pada sumber, bukan nol.">
            <DataTable headers={['Perusahaan', 'Expense Ratio', 'Net Profit Margin', 'G&A Ratio', 'Finance Cost Ratio', 'Salary Ratio']} rows={companyRows} right={[1,2,3,4,5]} />
            <div className="mt-5 rounded-lg bg-amber-50 p-4 text-sm leading-relaxed text-amber-900 dark:bg-amber-900/20 dark:text-amber-200"><strong>Key insight:</strong> Pada {selectedYear}, Adira mencatat Total Expense Ratio {pct(adira?.expenseRatio)} dan Net Profit Margin {pct(adira?.npm)}. Data menunjukkan porsi beban terhadap pendapatan lebih tinggi dibanding FIFGROUP dan BCA Finance, sementara margin laba bersihnya lebih rendah.</div>
          </Panel></div>

          <div className="mb-8"><Panel title={`Ringkasan Laporan Laba Rugi ${selectedYear}`} subtitle="Satuan angka: Rp juta. Perbandingan dibatasi pada tiga perusahaan yang memiliki data laporan keuangan dalam dataset.">
            <DataTable headers={['Perusahaan', 'Total Income', 'Total Expenses', 'Profit Before Tax', 'Net Income']} rows={financialRows} right={[1,2,3,4]} />
          </Panel></div>

          <div className="mb-8"><Panel title={`Posisi Keuangan ${selectedYear}`} subtitle="Satuan angka: Rp juta. Kolom yang tidak tersedia pada sumber ditampilkan sebagai —.">
            <DataTable headers={['Perusahaan', 'Total Assets', 'Net Financing Receivables', 'Total Liabilities', 'Total Equity']} rows={balanceRows} right={[1,2,3,4]} />
          </Panel></div>

          <div className="mb-8"><Panel title="Produktivitas dan Skala Perusahaan 2025" subtitle="AF dan NPAT dalam Rp triliun; produktivitas per karyawan ditampilkan dalam Rp juta per karyawan.">
            <DataTable headers={['Perusahaan', 'Annual Financing', 'NPAT', 'Karyawan', 'AF / Karyawan', 'NPAT / Karyawan']} rows={comparisonRows} right={[1,2,3,4,5]} />
            <div className="mt-4 text-xs leading-relaxed text-gray-500">Catatan: perhitungan per karyawan mengikuti angka dan satuan yang tercantum dalam file perbandingan. Angka AF per karyawan dan NPAT per karyawan bukan rasio margin.</div>
          </Panel></div>

          <Panel title="Catatan Data dan Metodologi">
            <ul className="list-disc space-y-2 pl-5 text-sm text-gray-600 dark:text-gray-300">{dataNotes.map((note) => <li key={note}>{note}</li>)}</ul>
          </Panel>
        </div>
      </main>
    </div>
  </div>;
}
