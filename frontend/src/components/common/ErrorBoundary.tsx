import { Component, type ErrorInfo, type ReactNode } from 'react';
export default class ErrorBoundary extends Component<{children:ReactNode},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(error:Error,info:ErrorInfo){console.error('UI error',error,info);}
  render(){return this.state.failed?<div className="error-panel"><h2>Something went wrong</h2><p>Refresh the page to restore the command center.</p><button className="btn btn-primary" onClick={()=>location.reload()}>Reload</button></div>:this.props.children;}
}
