
import {useEffect, useState} from 'react';
import {
  FileBarChart,
  Activity,
  Siren,
  CarFront,
  ShieldAlert,
  Download
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { api } from '../../services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import LiveJunctionPanel from '../../components/traffic/LiveJunctionPanel';

type ReportType = 'incidents' | 'traffic' | 'emergencies' | 'accidents';
type ReportRecord = Record<string, unknown>;

interface ReportOverview {
  totalIncidents: number;
  totalTrafficRecords: number;
  totalEmergencies: number;
  totalAccidents: number;
  resolvedIncidents: number;
  activeEmergencies: number;
  totalFatalities: number;
  totalInjuries: number;
}

interface ReportList {
  records: ReportRecord[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface ReportColumn {
  label: string;
  key: string;
}

const reportColumns: Record<ReportType, ReportColumn[]> = {
  incidents: [
    { label: 'Title', key: 'title' },
    { label: 'Type', key: 'incidentType' },
    { label: 'Severity', key: 'severity' },
    { label: 'Location', key: 'location.address' },
    { label: 'Status', key: 'status' },
    { label: 'Reported By', key: 'reportedBy' },
    { label: 'Assigned Officer', key: 'assignedOfficer' },
    { label: 'Reported On', key: 'createdAt' },
    { label: 'Resolved On', key: 'resolvedAt' }
  ],
  traffic: [
    { label: 'Junction', key: 'junction' },
    { label: 'Vehicles', key: 'vehicleCount' },
    { label: 'Average Speed', key: 'averageSpeed' },
    { label: 'Density', key: 'trafficDensity' },
    { label: 'Congestion', key: 'congestionLevel' },
    { label: 'Predicted Traffic', key: 'predictedTraffic' },
    { label: 'Source', key: 'source' },
    { label: 'Prediction Time', key: 'predictionTime' }
  ],
  emergencies: [
    { label: 'Emergency ID', key: 'emergencyId' },
    { label: 'Title', key: 'title' },
    { label: 'Type', key: 'emergencyType' },
    { label: 'Priority', key: 'priority' },
    { label: 'Location', key: 'location.address' },
    { label: 'Status', key: 'status' },
    { label: 'Assigned Officer', key: 'assignedOfficer' },
    { label: 'Reported On', key: 'createdAt' },
    { label: 'Resolved On', key: 'resolvedAt' }
  ],
  accidents: [
    { label: 'Incident', key: 'incident' },
    { label: 'Accident Type', key: 'accidentType' },
    { label: 'Vehicles Involved', key: 'vehiclesInvolved' },
    { label: 'Injuries', key: 'injuries' },
    { label: 'Fatalities', key: 'fatalities' },
    { label: 'Investigation', key: 'investigationStatus' },
    { label: 'Reported By', key: 'reportedBy' },
    { label: 'Investigated By', key: 'investigatedBy' },
    { label: 'Accident Date', key: 'accidentDate' }
  ]
};

const reportLabels: Record<ReportType, string> = {
  incidents: 'Incident Reports',
  traffic: 'Traffic Reports',
  emergencies: 'Emergency Reports',
  accidents: 'Accident Reports'
};

const initialData: Record<ReportType, ReportList | null> = {
  incidents: null,
  traffic: null,
  emergencies: null,
  accidents: null
};

function readPath(record: ReportRecord, path: string): unknown {
  return path.split('.').reduce<unknown>((value, key) => {
    if (value && typeof value === 'object') {
      return (value as Record<string, unknown>)[key];
    }
    return undefined;
  }, record);
}


function formatValue(value: unknown, key?: string): string {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  if (typeof value === 'object') {
    const object = value as Record<string, unknown>;

    const displayValue =
      object.name ??
      object.fullName ??
      object.username ??
      object.email ??
      object.title ??
      object._id;

    return displayValue !== undefined
      ? String(displayValue)
      : '—';
  }

  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  if (typeof value === 'number') {
    return value.toLocaleString('en-IN');
  }

  const dateFields = [
    'createdAt',
    'resolvedAt',
    'predictionTime',
    'accidentDate'
  ];

  const stringValue = String(value);

  if (
    key &&
    dateFields.includes(key) &&
    !Number.isNaN(Date.parse(stringValue))
  ) {
    return new Date(stringValue).toLocaleString('en-IN');
  }

  return stringValue;
}


function getReportBadgeClass(key: string, value: unknown): string | null {
  if (typeof value !== 'string') return null;

  const normalized = value.toLowerCase();

  const badgeStyles: Record<string, string> = {
    resolved: 'success',
    completed: 'success',
    low: 'success',

    pending: 'warning',
    reported: 'warning',
    acknowledged: 'warning',
    medium: 'warning',
    investigating: 'info',

    verified: 'info',
    assigned: 'info',
    dispatched: 'info',
    onScene: 'info',
    inProgress: 'info',

    high: 'orange',
    critical: 'danger',
    rejected: 'danger',
    cancelled: 'danger'
  };

  const badgeFields = [
    'status',
    'priority',
    'severity',
    'investigationStatus',
    'trafficDensity',
    'congestionLevel',
    'predictedTraffic'
  ];

  if (!badgeFields.includes(key)) return null;

  const style = badgeStyles[normalized];

  return style ? `report-badge report-badge--${style}` : 'report-badge';
}

export default function Reports() {
  const [overview, setOverview] = useState<ReportOverview | null>(null);
  const [reportData, setReportData] = useState(initialData);
  const [selectedReport, setSelectedReport] =
    useState<ReportType>('incidents');

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [pdfExporting, setPdfExporting] = useState(false);
  const [error, setError] = useState('');
const [page, setPage] = useState(1);
const pageLimit = 10;

  useEffect(() => {
    let active = true;

    const loadReports = async () => {
      try {
        setLoading(true);
        setError('');

        const params = {
          ...(startDate ? { startDate } : {}),
          ...(endDate ? { endDate } : {}),
page,
limit: pageLimit
        };

        const [
          overviewResponse,
          incidentsResponse,
          trafficResponse,
          emergenciesResponse,
          accidentsResponse
        ] = await Promise.all([
          api.get<ApiResponse<{ report: ReportOverview }>>(
            '/reports/overview',
            { params }
          ),
          api.get<ApiResponse<ReportList>>(
            '/reports/incidents',
            { params }
          ),
          api.get<ApiResponse<ReportList>>(
            '/reports/traffic',
            { params }
          ),
          api.get<ApiResponse<ReportList>>(
            '/reports/emergencies',
            { params }
          ),
          api.get<ApiResponse<ReportList>>(
            '/reports/accidents',
            { params }
          )
        ]);

        if (!active) return;

        setOverview(overviewResponse.data.data.report);

        setReportData({
          incidents: incidentsResponse.data.data,
          traffic: trafficResponse.data.data,
          emergencies: emergenciesResponse.data.data,
          accidents: accidentsResponse.data.data
        });
      } catch (err) {
        console.error('Failed to load reports:', err);

        if (active) {
          setError(
            'Unable to load reports. Please check your backend connection and permissions.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadReports();

    return () => {
      active = false;
    };
  }, [startDate, endDate, page]);

  const formatNumber = (value?: number) =>
    Number(value ?? 0).toLocaleString('en-IN');

  const currentReport = reportData[selectedReport];
  const columns = reportColumns[selectedReport];
  const records = currentReport?.records ?? [];

  const reportTiles = [
    {
      type: 'incidents' as const,
      title: 'Incident Reports',
      description: 'Reported incidents and resolution status',
      count: reportData.incidents?.pagination?.total,
      icon: FileBarChart
    },
    {
      type: 'traffic' as const,
      title: 'Traffic Reports',
      description: 'Vehicle volume, density and speed',
      count: reportData.traffic?.pagination?.total,
      icon: CarFront
    },
    {
      type: 'emergencies' as const,
      title: 'Emergency Reports',
      description: 'Emergency events and response records',
      count: reportData.emergencies?.pagination?.total,
      icon: Siren
    },
    {
      type: 'accidents' as const,
      title: 'Accident Reports',
      description: 'Accidents, injuries and fatalities',
      count: reportData.accidents?.pagination?.total,
      icon: ShieldAlert
    }
  ];


const exportCSV = async () => {
  try {
    setExporting(true);
    setError('');

    const params = {
      ...(startDate ? { startDate } : {}),
      ...(endDate ? { endDate } : {}),
      page: 1,
      limit: 100,
    };

    const endpoint = `/reports/${selectedReport}`;

    const firstResponse = await api.get<ApiResponse<ReportList>>(
      endpoint,
      { params }
    );

    const firstPage = firstResponse.data.data;
    const allRecords = [...(firstPage.records ?? [])];
    const totalPages = firstPage.pagination?.totalPages ?? 1;

    for (let currentPage = 2; currentPage <= totalPages; currentPage++) {
      const response = await api.get<ApiResponse<ReportList>>(
        endpoint,
        {
          params: {
            ...params,
            page: currentPage,
          },
        }
      );

      allRecords.push(...(response.data.data.records ?? []));
    }

    if (allRecords.length === 0) {
      setError('No records available to export.');
      return;
    }

    const headers = columns.map((column) => column.label);

    const rows = allRecords.map((record) =>
      columns.map((column) =>
        formatValue(readPath(record, column.key), column.key)
      )
    );

    const escapeCSV = (value: string) =>
      `"${value.replace(/"/g, '""')}"`;

    const csv = [
      headers.map(escapeCSV).join(','),
      ...rows.map((row) => row.map(escapeCSV).join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `${selectedReport}-report.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  } catch (err) {
    console.error('CSV export error:', err);
    setError('Unable to export report. Please try again.');
  } finally {
    setExporting(false);
  }
};

const exportPDF = async () => {
  try {
    setPdfExporting(true);
    setError('');

    const params = {
      ...(startDate ? { startDate } : {}),
      ...(endDate ? { endDate } : {}),
      page: 1,
      limit: 100,
    };

    const endpoint = `/reports/${selectedReport}`;

    // Fetch first page
    const firstResponse = await api.get<ApiResponse<ReportList>>(
      endpoint,
      { params }
    );

    const firstPage = firstResponse.data.data;
    const allRecords = [...(firstPage.records ?? [])];
    const totalPages = firstPage.pagination?.totalPages ?? 1;

    // Fetch remaining pages
    for (let currentPage = 2; currentPage <= totalPages; currentPage++) {
      const response = await api.get<ApiResponse<ReportList>>(
        endpoint,
        {
          params: {
            ...params,
            page: currentPage,
          },
        }
      );

      allRecords.push(...(response.data.data.records ?? []));
    }

    if (allRecords.length === 0) {
      setError('No records available to export.');
      return;
    }

    // Create PDF
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();

    // Report heading
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('TrafficMind AI', 14, 15);

    doc.setFontSize(13);
    doc.setFont('helvetica', 'normal');
    doc.text(reportLabels[selectedReport], 14, 23);

    // Report details
    doc.setFontSize(9);

    const generatedAt = new Date().toLocaleString('en-IN');

    doc.text(`Generated: ${generatedAt}`, 14, 31);

    doc.text(
      `Date Range: ${startDate || 'All'} to ${endDate || 'All'}`,
      14,
      37
    );

    doc.text(
      `Total Records: ${allRecords.length}`,
      pageWidth - 14,
      31,
      { align: 'right' }
    );

    const headers = columns.map((column) => column.label);

    const rows = allRecords.map((record) =>
      columns.map((column) =>
        formatValue(readPath(record, column.key), column.key)
      )
    );

    // Generate table
    autoTable(doc, {
      startY: 43,
      head: [headers],
      body: rows,
      theme: 'grid',
      styles: {
        fontSize: 7,
        cellPadding: 2,
        overflow: 'linebreak',
      },
      headStyles: {
        fillColor: [30, 64, 175],
        textColor: 255,
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [245, 247, 250],
      },
      margin: {
        left: 14,
        right: 14,
        bottom: 15,
      },
      didDrawPage: () => {
        const pageHeight = doc.internal.pageSize.getHeight();
        const pageNumber = doc.getNumberOfPages();

        doc.setFontSize(8);
        doc.text(
          `TrafficMind AI | Page ${pageNumber}`,
          pageWidth / 2,
          pageHeight - 7,
          { align: 'center' }
        );
      },
    });

    doc.save(`${selectedReport}-report.pdf`);

  } catch (err) {
    console.error('PDF export error:', err);
    setError('Unable to export PDF report. Please try again.');
  } finally {
    setPdfExporting(false);
  }
};


  return (
    <>
      <PageHeader
        title="Operations Reports"
        subtitle="Browse operational summaries and system-generated reports."
      />

      <div className="page-content">
        <LiveJunctionPanel focus="reports" />
        {error && (
          <section className="panel">
            <p role="alert">{error}</p>
          </section>
        )}

        <section className="panel">
          <div className="panel-heading">
            <h3>Operations Overview</h3>
            <p>Summary generated from connected backend records.</p>
          </div>

          {loading ? (
            <p>Loading report overview...</p>
          ) : overview ? (
            <div className="report-grid">
              <div className="report-tile">
                <FileBarChart />
                <strong>Total Incidents</strong>
                <span>{formatNumber(overview.totalIncidents)}</span>
              </div>

              <div className="report-tile">
                <Activity />
                <strong>Traffic Records</strong>
                <span>{formatNumber(overview.totalTrafficRecords)}</span>
              </div>

              <div className="report-tile">
                <Siren />
                <strong>Total Emergencies</strong>
                <span>{formatNumber(overview.totalEmergencies)}</span>
              </div>

              <div className="report-tile">
                <ShieldAlert />
                <strong>Total Accidents</strong>
                <span>{formatNumber(overview.totalAccidents)}</span>
              </div>

              <div className="report-tile">
                <strong>Resolved Incidents</strong>
                <span>{formatNumber(overview.resolvedIncidents)}</span>
              </div>

              <div className="report-tile">
                <strong>Active Emergencies</strong>
                <span>{formatNumber(overview.activeEmergencies)}</span>
              </div>

              <div className="report-tile">
                <strong>Total Injuries</strong>
                <span>{formatNumber(overview.totalInjuries)}</span>
              </div>

              <div className="report-tile">
                <strong>Total Fatalities</strong>
                <span>{formatNumber(overview.totalFatalities)}</span>
              </div>
            </div>
          ) : (
            <p>No overview data available.</p>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h3>Report Workspace</h3>
            <p>Choose a report category to inspect its records.</p>
          </div>

          <div className="report-grid">
            {reportTiles.map((tile) => {
              const Icon = tile.icon;
              const isSelected = selectedReport === tile.type;

              return (
                <button
                  type="button"
                  key={tile.type}
                  className={`report-tile ${isSelected ? 'active' : ''}`}
              onClick={() => {
  setSelectedReport(tile.type);
  setPage(1);
}}
                >
                  <Icon />
                  <strong>{tile.title}</strong>
                  <span>{tile.description}</span>
                  <span>
                    {formatNumber(tile.count)} records available
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h3>{reportLabels[selectedReport]}</h3>
            <p>
              Detailed records retrieved from the backend.
            </p>
          </div>

          <div className="report-grid">
            <div className="report-tile">
              <strong>Start Date</strong>
              <input
                type="date"
                value={startDate}
               onChange={(event) => {
  setStartDate(event.target.value);
  setPage(1);
}}
              />
            </div>

            <div className="report-tile">
              <strong>End Date</strong>
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(event) => {
  setEndDate(event.target.value);
  setPage(1);
}}
              />
            </div>

            <div className="report-tile">
              <strong>Records Found</strong>
              <span>
                {formatNumber(currentReport?.pagination?.total)}
              </span>
            </div>
          </div>

       <div
  style={{
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    margin: '16px 0',
    flexWrap: 'wrap',
  }}
>
  <button
    type="button"
    onClick={() => void exportCSV()}
    disabled={loading || exporting || pdfExporting || records.length === 0}
  >
    <Download size={16} />
    {exporting ? 'Exporting CSV...' : 'Export CSV'}
  </button>

  <button
    type="button"
    onClick={() => void exportPDF()}
    disabled={loading || exporting || pdfExporting || records.length === 0}
  >
    <Download size={16} />
    {pdfExporting ? 'Generating PDF...' : 'Export PDF'}
  </button>
</div>

          {loading ? (
            <p>Loading report records...</p>
          ) : records.length === 0 ? (
            <p>No records found for the selected report and date range.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    {columns.map((column) => (
                      <th key={column.key}>{column.label}</th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {records.map((record, index) => (
                    <tr
                      key={String(record._id ?? `${selectedReport}-${index}`)}
                    >
                      {columns.map((column) => (

<td key={column.key}>
  {(() => {
    const value = readPath(record, column.key);
    const badgeClass = getReportBadgeClass(column.key, value);

    return badgeClass ? (
      <span className={badgeClass}>
        {formatValue(value, column.key)}
      </span>
    ) : (
      formatValue(value, column.key)
    );
  })()}
</td>

                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

{!loading && currentReport?.pagination && (
  <p style={{ marginTop: '12px', fontSize: 13 }}>
    Showing {records.length} of{' '}
    {formatNumber(currentReport.pagination.total)} records.
  </p>
)}
          {!loading && currentReport?.pagination && (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: '16px',
      gap: '12px',
    }}
  >
    <span>
      Page {page} of {Math.max(1, currentReport.pagination.totalPages)}
    </span>

    <div style={{ display: 'flex', gap: '8px' }}>
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => setPage((previous) => previous - 1)}
      >
        Previous
      </button>

      <button
        type="button"
        disabled={page >= currentReport.pagination.totalPages}
        onClick={() => setPage((previous) => previous + 1)}
      >
        Next
      </button>
    </div>
  </div>
)}
        </section>
      </div>
    </>
  );
}
