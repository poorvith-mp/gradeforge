import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { MetaTags } from '../components/seo/MetaTags';
import { HeroPhotos } from '../components/HeroPhotos';
import { GradePreview } from '../components/GradePreview';
import { jsonLd, landingPages, type SeoPage } from '../seo/pages';

// An SEO page (VTU, Presidency, MIT, US 4.0, CGPA to percentage, SGPA vs CGPA). Text lives in src/seo/pages.ts.
export function LandingPage({ page }: { page: SeoPage }) {
  const [scaleId, setScaleId] = useState(page.scaleId ?? 'vtu');
  const schema = useMemo(() => jsonLd(page), [page]);
  return <>
    <MetaTags title={page.title} description={page.description} canonicalPath={page.path} schema={schema} />
    <main className="landing">
      <HeroPhotos id={scaleId} />
      <section className="intro compact">
        <Link to="/" className="eyebrow inline-flex items-center gap-1.5">Free · private · no sign-up</Link>
        <h1>{page.h1}</h1>
        <p>{page.lead}</p>
        <div className="flex flex-wrap items-center">
          <Link to="/calculator">Open calculator <ArrowRight className="inline w-4 h-4" /></Link>
          <Link to="/docs#formulas">Read the formulas</Link>
        </div>
      </section>
      <GradePreview id={scaleId} onSelect={setScaleId} />
      <article className="seo-article">
        {page.sections?.map(s => <section key={s.h}>
          <h2>{s.h}</h2>
          {s.p && <p>{s.p}</p>}
          {s.table && <div className="seo-table"><table>
            <thead><tr>{s.table.head.map(h => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>{s.table.rows.map(row => <tr key={row.join()}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
          </table></div>}
          {s.list && <ul>{s.list.map(item => <li key={item}>{item}</li>)}</ul>}
          {s.source && <p className="seo-source">Source: <a href={s.source.url} target="_blank" rel="noopener noreferrer">{s.source.label}</a></p>}
        </section>)}
      </article>
      {page.faqs && <section className="questions">
        <h2 className="section-heading">Common questions</h2>
        {page.faqs.map(f => <details key={f.q}><summary>{f.q}</summary>{f.a}</details>)}
      </section>}
      <nav className="seo-related" aria-label="More calculators">
        <h2>More calculators and guides</h2>
        <div>{landingPages.filter(p => p !== page).map(p => <Link key={p.path} to={p.path}>{p.h1}</Link>)}</div>
      </nav>
    </main>
  </>;
}
