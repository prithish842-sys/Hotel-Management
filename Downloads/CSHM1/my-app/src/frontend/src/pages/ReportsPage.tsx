import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, FileText } from "lucide-react";
import { useMemo, useState } from "react";

type ReportPeriod = "daily" | "weekly" | "monthly" | "custom";

const REPORT_ROWS = [
  { date: "2026-07-11", room: "101", guest: "Aarav Sharma", booking: 4500, expenses: 850, checkIns: 1, checkOuts: 0 },
  { date: "2026-07-11", room: "203", guest: "Diya Patel", booking: 6200, expenses: 1200, checkIns: 1, checkOuts: 1 },
  { date: "2026-07-10", room: "401", guest: "Kabir Mehta", booking: 9800, expenses: 2100, checkIns: 0, checkOuts: 1 },
  { date: "2026-07-09", room: "302", guest: "Ishita Rao", booking: 7200, expenses: 640, checkIns: 1, checkOuts: 0 },
  { date: "2026-07-08", room: "104", guest: "Rohan Iyer", booking: 5100, expenses: 900, checkIns: 1, checkOuts: 1 },
  { date: "2026-07-06", room: "501", guest: "Meera Nair", booking: 11500, expenses: 3200, checkIns: 1, checkOuts: 1 },
  { date: "2026-07-03", room: "304", guest: "Vivaan Singh", booking: 6800, expenses: 780, checkIns: 1, checkOuts: 1 },
  { date: "2026-07-01", room: "201", guest: "Anaya Gupta", booking: 5900, expenses: 1100, checkIns: 1, checkOuts: 1 },
];

const PAGE_SIZE = 5;

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

function downloadBlob(content: BlobPart, type: string, filename: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function ReportsPage() {
  const [period, setPeriod] = useState<ReportPeriod>("daily");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);

  const filteredRows = useMemo(() => {
    const latest = new Date(`${REPORT_ROWS[0].date}T00:00:00`);
    return REPORT_ROWS.filter((row) => {
      const rowDate = new Date(`${row.date}T00:00:00`);
      if (period === "daily") return row.date === REPORT_ROWS[0].date;
      if (period === "weekly") return latest.getTime() - rowDate.getTime() <= 6 * 86_400_000;
      if (period === "monthly") return row.date.slice(0, 7) === REPORT_ROWS[0].date.slice(0, 7);
      return (!startDate || row.date >= startDate) && (!endDate || row.date <= endDate);
    });
  }, [period, startDate, endDate]);

  const summary = useMemo(() => {
    const totals = filteredRows.reduce(
      (result, row) => ({
        revenue: result.revenue + row.booking + row.expenses,
        checkIns: result.checkIns + row.checkIns,
        checkOuts: result.checkOuts + row.checkOuts,
      }),
      { revenue: 0, checkIns: 0, checkOuts: 0 },
    );
    return { ...totals, occupancy: Math.round((new Set(filteredRows.map((row) => row.room)).size / 20) * 100) };
  }, [filteredRows]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const visibleRows = filteredRows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function selectPeriod(value: string) {
    setPeriod(value as ReportPeriod);
    setPage(1);
  }

  function exportCsv() {
    const header = ["Date", "Room", "Guest", "Room Booking", "Expenses"];
    const rows = filteredRows.map((row) => [row.date, row.room, row.guest, formatCurrency(row.booking), formatCurrency(row.expenses)]);
    const csv = [header, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    downloadBlob(`\uFEFF${csv}`, "text/csv;charset=utf-8", `${period}-hotel-report.csv`);
  }

  async function exportPdf() {
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF();
    pdf.setFontSize(18);
    pdf.text("HOTEL FRONT OFFICE", 14, 18);
    pdf.setFontSize(12);
    pdf.text(`${period.toUpperCase()} REPORT`, 14, 28);
    filteredRows.forEach((row, index) => {
      pdf.text(`${row.date} | Room ${row.room} | ${row.guest} | ${formatCurrency(row.booking)} | ${formatCurrency(row.expenses)}`, 14, 42 + index * 10);
    });
    pdf.save(`${period}-hotel-report.pdf`);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <span className="eyebrow text-accent/80">Front Office</span>
      <div className="mt-1 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-wide text-foreground sm:text-3xl">Reports</h1>
          <p className="mt-2 text-sm text-muted-foreground">Room bookings and expense summaries.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={exportCsv}><Download className="h-4 w-4" />Export as CSV</Button>
          <Button onClick={exportPdf}><FileText className="h-4 w-4" />Export as PDF</Button>
        </div>
      </div>

      <Card className="mt-8 border-0 bg-card">
        <CardContent className="py-5">
          <Tabs value={period} onValueChange={selectPeriod}>
            <TabsList className="h-auto flex-wrap">
              <TabsTrigger value="daily">Daily</TabsTrigger>
              <TabsTrigger value="weekly">Weekly</TabsTrigger>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
              <TabsTrigger value="custom">Custom Range</TabsTrigger>
            </TabsList>
          </Tabs>
          {period === "custom" && (
            <div className="mt-4 grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-2">
              <Input type="date" aria-label="Report start date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
              <Input type="date" aria-label="Report end date" min={startDate} value={endDate} onChange={(event) => setEndDate(event.target.value)} />
            </div>
          )}
        </CardContent>
      </Card>

      <section aria-label="Report summary" className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border border-gray-200 bg-card shadow-md transition-all hover:shadow-lg dark:border-border"><CardContent className="py-5"><span className="eyebrow">Total Revenue</span><p className="mt-2 font-display text-2xl font-semibold text-foreground">{formatCurrency(summary.revenue)}</p></CardContent></Card>
        <Card className="border border-gray-200 bg-card shadow-md transition-all hover:shadow-lg dark:border-border"><CardContent className="py-5"><span className="eyebrow">Occupancy Rate</span><p className="mt-2 font-display text-2xl font-semibold text-foreground">{summary.occupancy}%</p></CardContent></Card>
        <Card className="border border-gray-200 bg-card shadow-md transition-all hover:shadow-lg dark:border-border"><CardContent className="py-5"><span className="eyebrow">Check-ins / Check-outs</span><p className="mt-2 font-display text-2xl font-semibold text-foreground">{summary.checkIns} / {summary.checkOuts}</p></CardContent></Card>
      </section>

      <Card className="mt-4 overflow-hidden border-0 bg-card">
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr><th className="px-5 py-3">Date</th><th className="px-5 py-3">Room</th><th className="px-5 py-3">Guest</th><th className="px-5 py-3 text-right">Room Bookings</th><th className="px-5 py-3 text-right">Expenses</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visibleRows.map((row) => (
                <tr key={`${row.date}-${row.room}`}><td className="px-5 py-4">{row.date}</td><td className="px-5 py-4 font-medium">{row.room}</td><td className="px-5 py-4">{row.guest}</td><td className="px-5 py-4 text-right font-mono">{formatCurrency(row.booking)}</td><td className="px-5 py-4 text-right font-mono">{formatCurrency(row.expenses)}</td></tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between border-t border-border px-5 py-4">
            <p className="text-xs text-muted-foreground">Page {page} of {pageCount} · {filteredRows.length} records</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>Previous</Button>
              <Button variant="outline" size="sm" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount}>Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
