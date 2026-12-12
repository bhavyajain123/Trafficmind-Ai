    import PageHeader from '../../components/common/PageHeader';
import EmergencyAlertCard from '../../components/dashboard/EmergencyAlertCard';
import EmergencyRoute from '../../components/maps/EmergencyRoute';
import TrafficMap from '../../components/maps/TrafficMap';
    export default function EmergencyHistory(){
      return <><PageHeader title="Emergency Event History" subtitle="Review recent emergency events and their resolution state."/><div className="page-content"><section className="panel"><div className="panel-heading"><div><h3>Priority response queue</h3><p>Illustrative emergency events requiring operator oversight</p></div></div><EmergencyAlertCard/></section><section className="panel"><div className="panel-heading"><h3>Route coordination</h3></div><EmergencyRoute/><TrafficMap/></section></div></>;
    }
