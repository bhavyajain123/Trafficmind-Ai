import PageHeader from '../../components/common/PageHeader';
import EmergencyAlertCard from '../../components/dashboard/EmergencyAlertCard';
import EmergencyManagement from '../../components/dashboard/EmergencyManagement';
import EmergencyRoute from '../../components/maps/EmergencyRoute';
import TrafficMap from '../../components/maps/TrafficMap';
import EmergencyIntelligencePanel from '../../components/dashboard/EmergencyIntelligencePanel';
import LiveJunctionPanel from '../../components/traffic/LiveJunctionPanel';

export default function EmergencyDashboard() {
  return (
    <>
      <PageHeader
        title="Emergency Response"
        subtitle="Monitor priority events and emergency vehicle progress."
      />

      <div className="page-content">
        <LiveJunctionPanel focus="emergency" />
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Priority response queue</h3>
              <p>Live emergency events requiring operator oversight</p>
            </div>
          </div>

          <EmergencyAlertCard />
        </section>

        <EmergencyManagement />
        <EmergencyIntelligencePanel />

        <section className="panel">
          <div className="panel-heading">
            <h3>Route coordination</h3>
          </div>

          <EmergencyRoute />
          <TrafficMap />
        </section>
      </div>
    </>
  );
}