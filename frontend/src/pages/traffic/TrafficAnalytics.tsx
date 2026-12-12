
import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import TrafficChart from '../../components/dashboard/TrafficChart';
import CongestionChart from '../../components/dashboard/CongestionChart';
import {
  analyticsService,
  type AnalyticsOverview,
  type TrafficAnalytics as TrafficAnalyticsData,
  type JunctionAnalytics,
  type AnalyticsTrends,
  type DateRangeParams,
} from '../../services/analyticsService';

export default function TrafficAnalytics() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [traffic, setTraffic] = useState<TrafficAnalyticsData | null>(null);
  const [junctions, setJunctions] = useState<JunctionAnalytics[]>([]);
  const [trends, setTrends] = useState<AnalyticsTrends | null>(null);
  const [incidents, setIncidents] = useState<any>(null);
  const [emergencies, setEmergencies] = useState<any>(null);
  const [accidents, setAccidents] = useState<any>(null);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const params: DateRangeParams = {
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
      };

      const [
        overviewData,
        trafficData,
        junctionData,
        trendData,
        incidentData,
        emergencyData,
        accidentData,
      ] = await Promise.all([
        analyticsService.getOverview(params),
        analyticsService.getTraffic(params),
        analyticsService.getJunctions(params),
        analyticsService.getTrends(params),
        analyticsService.getIncidents(params),
        analyticsService.getEmergencies(params),
        analyticsService.getAccidents(params),
      ]);

      setOverview(overviewData);
      setTraffic(trafficData);
      setJunctions(junctionData);
      setTrends(trendData);
      setIncidents(incidentData);
      setEmergencies(emergencyData);
      setAccidents(accidentData);
    } catch (err) {
      console.error('Failed to load analytics:', err);
      setError('Unable to load analytics. Please check the backend connection and try again.');
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const formatNumber = (value?: number) =>
    Number(value ?? 0).toLocaleString('en-IN', {
      maximumFractionDigits: 2,
    });

const getGroups = (data: any, key: string): any[] => {
  return Array.isArray(data?.[key]) ? data[key] : [];
};

  return (
    <>
      <PageHeader
        title="Traffic Analytics"
        subtitle="Analyze traffic flow, incidents, emergencies and network performance."
      />

      <div className="page-content">
        <section className="panel">
          <div className="panel-heading">
            <h3>Analytics Date Filter</h3>
            <p>Filter backend analytics using a date range.</p>
          </div>

          <div className="form-grid">
            <label>
              Start Date
              <input
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={(event) => setStartDate(event.target.value)}
              />
            </label>

            <label>
              End Date
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(event) => setEndDate(event.target.value)}
              />
            </label>
          </div>

          <button
            className="btn btn-primary"
            type="button"
            onClick={loadAnalytics}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Refresh Analytics'}
          </button>
        </section>

        {error && (
          <section className="panel">
            <p role="alert">{error}</p>
          </section>
        )}

        <section className="panel">
          <div className="panel-heading">
            <h3>Operational Overview</h3>
            <p>Summary calculated from backend database records.</p>
          </div>

          {loading ? (
            <p>Loading overview...</p>
          ) : overview ? (
            <div className="report-grid">
              <div className="report-tile">
                <strong>Total Incidents</strong>
                <span>{formatNumber(overview.totalIncidents)}</span>
              </div>
              <div className="report-tile">
                <strong>Total Traffic Records</strong>
                <span>{formatNumber(overview.totalTrafficRecords)}</span>
              </div>
              <div className="report-tile">
                <strong>Total Emergencies</strong>
                <span>{formatNumber(overview.totalEmergencies)}</span>
              </div>
              <div className="report-tile">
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
            <h3>Traffic Performance</h3>
            <p>Traffic volume, density and speed statistics.</p>
          </div>

          {loading ? (
            <p>Loading traffic analytics...</p>
          ) : traffic ? (
            <div className="report-grid">
              <div className="report-tile">
                <strong>Total Records</strong>
                <span>{formatNumber(traffic.summary.totalRecords)}</span>
              </div>
              <div className="report-tile">
                <strong>Total Vehicles</strong>
                <span>{formatNumber(traffic.summary.totalVehicles)}</span>
              </div>
              <div className="report-tile">
                <strong>Average Vehicles</strong>
                <span>{formatNumber(traffic.summary.averageVehicles)}</span>
              </div>
              <div className="report-tile">
                <strong>Average Speed</strong>
                <span>{formatNumber(traffic.summary.averageSpeed)} km/h</span>
              </div>
            </div>
          ) : (
            <p>No traffic data available.</p>
          )}
        </section>

        <div className="content-grid equal">
          <section className="panel">
            <div className="panel-heading">
              <h3>Traffic Volume Trend</h3>
            </div>
            <TrafficChart />
          </section>

          <section className="panel">
            <div className="panel-heading">
              <h3>Congestion by Junction</h3>
            </div>
            <CongestionChart />
          </section>
        </div>

        <section className="panel">
          <div className="panel-heading">
            <h3>Junction Performance</h3>
            <p>Traffic statistics grouped by individual junctions.</p>
          </div>

          {loading ? (
            <p>Loading junction data...</p>
          ) : junctions.length === 0 ? (
            <p>No junction analytics available.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Junction</th>
                    <th>Records</th>
                    <th>Total Vehicles</th>
                    <th>Avg. Vehicles</th>
                    <th>Avg. Speed</th>
                    <th>Low</th>
                    <th>Medium</th>
                    <th>High</th>
                  </tr>
                </thead>
                <tbody>
                  {junctions.map((junction) => (
                    <tr key={junction.junctionId}>
                      <td>{junction.junctionName}</td>
                      <td>{formatNumber(junction.totalRecords)}</td>
                      <td>{formatNumber(junction.totalVehicles)}</td>
                      <td>{formatNumber(junction.averageVehicles)}</td>
                      <td>{formatNumber(junction.averageSpeed)} km/h</td>
                      <td>{formatNumber(junction.lowCongestion)}</td>
                      <td>{formatNumber(junction.mediumCongestion)}</td>
                      <td>{formatNumber(junction.highCongestion)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="content-grid equal">
<section className="panel">
  <div className="panel-heading">
    <h3>Incident Analytics</h3>
    <p>Incidents grouped by status, severity and type.</p>
  </div>

  {loading ? (
    <p>Loading...</p>
  ) : incidents ? (
    <>
      <h4>By Status</h4>
      <div className="report-grid">
        {getGroups(incidents, 'status').map((item, index) => (
          <div className="report-tile" key={item._id || index}>
            <strong>{item._id || 'Unknown'}</strong>
            <span>{formatNumber(item.count)}</span>
          </div>
        ))}
      </div>

      <h4>By Severity</h4>
      <div className="report-grid">
        {getGroups(incidents, 'severity').map((item, index) => (
          <div className="report-tile" key={item._id || index}>
            <strong>{item._id || 'Unknown'}</strong>
            <span>{formatNumber(item.count)}</span>
          </div>
        ))}
      </div>

      <h4>By Incident Type</h4>
      <div className="report-grid">
        {getGroups(incidents, 'incidentTypes').map((item, index) => (
          <div className="report-tile" key={item._id || index}>
            <strong>{item._id || 'Unknown'}</strong>
            <span>{formatNumber(item.count)}</span>
          </div>
        ))}
      </div>
    </>
  ) : (
    <p>No incident analytics available.</p>
  )}
</section>

<section className="panel">
  <div className="panel-heading">
    <h3>Emergency Analytics</h3>
    <p>Emergency records grouped by status, priority and type.</p>
  </div>

  {loading ? (
    <p>Loading...</p>
  ) : emergencies ? (
    <>
      <h4>By Status</h4>
      <div className="report-grid">
        {getGroups(emergencies, 'status').map((item, index) => (
          <div className="report-tile" key={item._id || index}>
            <strong>{item._id || 'Unknown'}</strong>
            <span>{formatNumber(item.count)}</span>
          </div>
        ))}
      </div>

      <h4>By Priority</h4>
      <div className="report-grid">
        {getGroups(emergencies, 'priority').map((item, index) => (
          <div className="report-tile" key={item._id || index}>
            <strong>{item._id || 'Unknown'}</strong>
            <span>{formatNumber(item.count)}</span>
          </div>
        ))}
      </div>

      <h4>By Emergency Type</h4>
      <div className="report-grid">
        {getGroups(emergencies, 'emergencyTypes').map((item, index) => (
          <div className="report-tile" key={item._id || index}>
            <strong>{item._id || 'Unknown'}</strong>
            <span>{formatNumber(item.count)}</span>
          </div>
        ))}
      </div>
    </>
  ) : (
    <p>No emergency analytics available.</p>
  )}
</section>
        </div>

<section className="panel">
  <div className="panel-heading">
    <h3>Accident Analytics</h3>
    <p>Accident investigation and impact statistics.</p>
  </div>

  {loading ? (
    <p>Loading...</p>
  ) : accidents ? (
    <>
      <h4>Investigation Status</h4>
      <div className="report-grid">
        {getGroups(accidents, 'investigationStatus').map((item, index) => (
          <div className="report-tile" key={item._id || index}>
            <strong>{item._id || 'Unknown'}</strong>
            <span>{formatNumber(item.count)}</span>
          </div>
        ))}
      </div>

      <h4>Accident Types</h4>
      <div className="report-grid">
        {getGroups(accidents, 'accidentTypes').map((item, index) => (
          <div className="report-tile" key={item._id || index}>
            <strong>{item._id || 'Unknown'}</strong>
            <span>{formatNumber(item.count)}</span>
          </div>
        ))}
      </div>

      <h4>Accident Impact</h4>
      <div className="report-grid">
        <div className="report-tile">
          <strong>Total Accidents</strong>
          <span>{formatNumber(accidents.impact?.totalAccidents)}</span>
        </div>
        <div className="report-tile">
          <strong>Vehicles Involved</strong>
          <span>{formatNumber(accidents.impact?.totalVehicles)}</span>
        </div>
        <div className="report-tile">
          <strong>Total Injuries</strong>
          <span>{formatNumber(accidents.impact?.totalInjuries)}</span>
        </div>
        <div className="report-tile">
          <strong>Total Fatalities</strong>
          <span>{formatNumber(accidents.impact?.totalFatalities)}</span>
        </div>
      </div>
    </>
  ) : (
    <p>No accident analytics available.</p>
  )}
</section>

        <section className="panel">
          <div className="panel-heading">
            <h3>Operational Trends</h3>
            <p>Counts grouped by date from the analytics backend.</p>
          </div>

          {loading ? (
            <p>Loading operational trends...</p>
          ) : trends ? (
            <div className="report-grid">
              <div className="report-tile">
                <strong>Incident Trend</strong>
                <span>{trends.incidents.length} date groups</span>
              </div>
              <div className="report-tile">
                <strong>Traffic Trend</strong>
                <span>{trends.traffic.length} date groups</span>
              </div>
              <div className="report-tile">
                <strong>Emergency Trend</strong>
                <span>{trends.emergencies.length} date groups</span>
              </div>
              <div className="report-tile">
                <strong>Accident Trend</strong>
                <span>{trends.accidents.length} date groups</span>
              </div>
            </div>
          ) : (
            <p>No operational trend data available.</p>
          )}
        </section>
      </div>
    </>
  );
}
