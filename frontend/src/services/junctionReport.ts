import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { DIRS, DIR_HI, junctionApi, fmtTime } from './junctionApi';

type DocWithTable = jsPDF & { lastAutoTable?: { finalY: number } };

/** Fetch the live report from the AI service and download it as a PDF. */
export async function downloadJunctionReport() {
  const r = await junctionApi.report();
  const doc = new jsPDF() as DocWithTable;
  const W = doc.internal.pageSize.getWidth();

  doc.setFillColor(7, 19, 33);
  doc.rect(0, 0, W, 34, 'F');
  doc.setTextColor(56, 189, 248);
  doc.setFontSize(10);
  doc.text('TRAFFICMIND AI', 14, 12);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.text('Smart Junction Report: 4-Road Chowk, Delhi NCR', 14, 22);
  doc.setFontSize(9);
  doc.setTextColor(170, 180, 195);
  doc.text(`Generated ${r.generated_at}  |  Runtime ${fmtTime(r.runtime_seconds)}  |  Mode ${r.mode.toUpperCase()}`, 14, 29);

  const next = () => (doc.lastAutoTable?.finalY ?? 40) + 10;
  const head = { fillColor: [14, 116, 144] as [number, number, number] };

  autoTable(doc, {
    startY: 42,
    head: [['Metric', 'Value']],
    body: [
      ['Waiting load (AI adaptive)', r.metrics.delay_adaptive.toLocaleString('en-IN')],
      ['Waiting load (fixed 30s timer)', r.metrics.delay_fixed.toLocaleString('en-IN')],
      ['Waiting time saved by AI', `${r.metrics.delay_saved_percent}%`],
      ['Signal cycles', String(r.cycles)],
      ['Emergency priorities given', String(r.emergencies)],
      ['Red-light violations', String(r.violations)],
      ['Total fines (challan)', `Rs ${r.fines_inr.toLocaleString('en-IN')}`],
      ['Incidents', String(r.incidents.length)],
    ],
    headStyles: head,
  });

  autoTable(doc, {
    startY: next(),
    head: [['Road', 'Camera', 'Avg vehicles', 'Peak', 'Green (s)', 'Vehicles tracked', 'Violations']],
    body: DIRS.map((d) => {
      const x = r.roads[d];
      return [DIR_HI[d], x.label, x.avg_count, x.peak_count, x.green_seconds, x.unique_vehicles, x.violations];
    }),
    headStyles: head,
  });

  if (r.forecast?.roads && Object.keys(r.forecast.roads).length) {
    autoTable(doc, {
      startY: next(),
      head: [['Forecast', 'Now', '+5 min', '+10 min', '+15 min', 'Trend']],
      body: DIRS.map((d) => {
        const f = r.forecast.roads[d];
        return [DIR_HI[d], f.now, f.in_5, f.in_10, f.in_15, f.trend];
      }),
      headStyles: head,
    });
    if (r.forecast.advice) {
      doc.setFontSize(9);
      doc.setTextColor(60, 60, 60);
      doc.text(`AI advice: ${r.forecast.advice}`, 14, next() - 4);
    }
  }

  if (r.incidents.length) {
    autoTable(doc, {
      startY: next() + 2,
      head: [['Time', 'Road', 'Type', 'Status', 'Details']],
      body: r.incidents.map((i) => [i.opened_at, DIR_HI[i.approach], i.type, i.status, i.message]),
      headStyles: { fillColor: [185, 28, 28] },
      styles: { fontSize: 8 },
    });
  }

  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text(
    'Waiting load = PCU x seconds spent at red. Forecast is trend-based (last ~3 min).',
    14,
    doc.internal.pageSize.getHeight() - 8,
  );
  doc.save(`trafficmind-junction-report-${Date.now()}.pdf`);
}
