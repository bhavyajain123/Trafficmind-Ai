import { ArrowUpRight, Activity, ShieldCheck, Siren, Waypoints } from 'lucide-react';

export default function LandingPage() {
  return (
    <main className="landing landing-premium">
      <div className="landing-image" aria-hidden="true" />
      <div className="landing-image-shade" aria-hidden="true" />
      <nav className="landing-nav">
        <a className="landing-brand" href="/" aria-label="TrafficMind home">
          <span className="brand-mark"><Activity size={22} /></span>
          <span><strong>TRAFFICMIND</strong><small>INTELLIGENT MOBILITY</small></span>
        </a>
        <div className="landing-nav-right">
          <span className="landing-live"><i /> SYSTEM DEMO ONLINE</span>
          <a href="/dashboard" className="btn btn-primary">Open command center <ArrowUpRight size={16}/></a>
        </div>
      </nav>

      <section className="landing-hero">
        <span className="eyebrow"><i className="pulse-dot"/> INTELLIGENT URBAN MOBILITY</span>
        <h1>Make every<br/><em>intersection</em><br/>smarter.</h1>
        <p>One intelligent platform to understand traffic, predict congestion, coordinate adaptive signals and accelerate emergency response.</p>
        <div className="landing-actions">
          <a href="/dashboard" className="btn btn-primary">Explore command center <ArrowUpRight size={17}/></a>
          <a href="/traffic/live" className="landing-secondary">View live traffic <span>↗</span></a>
        </div>
        <div className="landing-metrics">
          <div><strong>24</strong><span>Connected junctions*</span></div>
          <div><strong>2.8k</strong><span>Vehicle observations*</span></div>
          <div><strong>AI</strong><span>Decision support</span></div>
        </div>
        <small className="landing-disclaimer">*Illustrative demo data · Not live city telemetry</small>
      </section>

      <div className="landing-feature-rail">
        <div><span><Waypoints size={17}/></span><b>Traffic intelligence</b><small>See the network clearly</small></div>
        <div><span><Activity size={17}/></span><b>Adaptive signals</b><small>Respond to changing demand</small></div>
        <div><span><Siren size={17}/></span><b>Emergency priority</b><small>Support faster response</small></div>
        <div><span><ShieldCheck size={17}/></span><b>Safer mobility</b><small>Human-supervised decisions</small></div>
      </div>
    </main>
  );
}
