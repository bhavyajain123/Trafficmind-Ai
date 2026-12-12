    import PageHeader from '../../components/common/PageHeader';
import TrafficChart from '../../components/dashboard/TrafficChart';
import CongestionChart from '../../components/dashboard/CongestionChart';
    export default function PerformanceReports(){
      return <><PageHeader title="Performance Reports" subtitle="Evaluate network performance against defined baselines."/><div className="page-content"><div className="content-grid equal"><section className="panel"><div className="panel-heading"><h3>Traffic volume trend</h3></div><TrafficChart/></section><section className="panel"><div className="panel-heading"><h3>Congestion by junction</h3></div><CongestionChart/></section></div><section className="panel"><div className="panel-heading"><h3>Model evaluation checklist</h3></div><div className="check-list"><p>• Evaluate with a time-based holdout split.</p><p>• Report MAE / RMSE for forecasting.</p><p>• Compare against historical-average baseline.</p><p>• Avoid presenting demo values as measured model results.</p></div></section></div></>;
    }
