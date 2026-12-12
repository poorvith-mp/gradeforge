import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { siteText } from '../../utils/siteContent';
import { landingPages } from '../../seo/pages';

export function Footer() {
  if (useLocation().pathname === '/print') return null;
  return <footer className="site-end print:hidden">
    <div className="end-inner">
      <div className="end-grid">
        <div>
          <h2>Try GradeForge</h2>
          <p data-cms="footer.tagline">{siteText('footer.tagline', 'Check your GPA with the grades you have.')}</p>
          <Link className="end-action" to="/calculator">Open calculator <ArrowRight size={17}/></Link>
        </div>
        <nav aria-label="Calculators"><h3>Calculators</h3>
          {landingPages.map(page => <Link key={page.path} to={page.path}>{page.short}</Link>)}
        </nav>
        <nav aria-label="Resources"><h3>Resources</h3>
          <Link to="/docs">Documentation</Link><Link to="/docs#questions">Common questions</Link>
          <Link to="/docs#grading-scales">Grading scales</Link><Link to="/contact">Support</Link>
        </nav>
        <nav aria-label="Project"><h3>Project</h3>
          <Link to="/about">About</Link><a href="https://github.com/poorvith-mp/gradeforge">GitHub</a>
          <a href="https://poorvithmp.com">Portfolio</a><a href="https://poorvithmp.com/blog">Writing</a>
        </nav>
      </div>
      <div className="end-credit">
        <div>Made by <a href="https://poorvithmp.com/about">Poorvith M P</a>
          <p data-cms="footer.privacy">{siteText('footer.privacy', 'Your grades and calculator entries never leave your browser. We only count anonymous page visits.')}</p>
        </div>
        <div>© {new Date().getFullYear()} GradeForge<p>Design inspiration from <a href="https://www.tasteskill.dev/" target="_blank" rel="noreferrer">Taste Skill ↗</a></p></div>
      </div>
    </div>
    <div className="end-type" aria-hidden="true">GradeForge</div>
  </footer>;
}
