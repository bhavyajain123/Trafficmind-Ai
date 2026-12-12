    import PageHeader from '../../components/common/PageHeader';
import TrafficMap from '../../components/maps/TrafficMap';
import LaneMonitor from '../../components/traffic/LaneMonitor';
import TrafficVideoPlayer from '../../components/traffic/TrafficVideoPlayer';
    export default function JunctionMonitoring(){
      return <><PageHeader title="Junction Monitoring" subtitle="Inspect intersection health, lane queues and operating status."/><div className="page-content"><div className="content-grid wide-left"><section className="panel"><div className="panel-heading"><div><h3>Traffic network map</h3><p>Illustrative junction locations</p></div></div><TrafficMap/></section><section className="panel"><div className="panel-heading"><h3>Lane monitor</h3></div><LaneMonitor/></section></div><section className="panel"><div className="panel-heading"><div><h3>Camera feed</h3><p>Connect an authorized stream for real-time inference</p></div></div><TrafficVideoPlayer/></section></div></>;
    }
