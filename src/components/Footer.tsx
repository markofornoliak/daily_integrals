import { Link } from '../lib/navigation'

export function Footer() {
  return <footer className="site-footer">
    <div className="footer-inner">
      <span className="footer-mark">ORBIT<span className="brand-dot">.</span></span>
      <span className="footer-note">A small daily practice in mathematical thinking.</span>
      <div className="footer-links"><Link to="/compare">About this build</Link><Link to="/submit">Submit a problem</Link><span>Local-first · No account required</span></div>
    </div>
  </footer>
}
