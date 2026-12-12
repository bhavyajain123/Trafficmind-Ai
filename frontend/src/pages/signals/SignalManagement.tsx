    import PageHeader from '../../components/common/PageHeader';
import SignalController from '../../components/signals/SignalController';
import SignalPhaseCard from '../../components/signals/SignalPhaseCard';
import SignalHistory from '../../components/signals/SignalHistory';
    export default function SignalManagement(){
      return <><PageHeader title="Signal Management" subtitle="Review signal phases, schedules and operational status."/><div className="page-content"><section className="panel"><div className="panel-heading"><div><h3>Control policy</h3><p>Recommendations are simulated; no real signal hardware is connected.</p></div></div><SignalController/></section><div className="content-grid equal"><section className="panel"><div className="panel-heading"><h3>Current signal phases</h3></div><div className="phase-grid"><SignalPhaseCard direction="North / South" color="green" seconds={18}/><SignalPhaseCard direction="East / West" color="red" seconds={37}/></div></section><section className="panel"><div className="panel-heading"><h3>Signal timing history</h3></div><SignalHistory/></section></div></div></>;
    }
