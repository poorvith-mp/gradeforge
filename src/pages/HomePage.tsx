import { GradePreview } from '../components/GradePreview';
import { DemoLoop } from '../components/DemoLoop';
import React, { useMemo, useState } from 'react';
import { homeFaqs, jsonLd, landingPages, seoPage } from '../seo/pages';
import { HeroPhotos } from '../components/HeroPhotos';
import { siteText } from '../utils/siteContent';
import { Link } from 'react-router-dom';
import { MetaTags } from '../components/seo/MetaTags';
import { ArrowRight, BookOpen, ShieldCheck } from 'lucide-react';

export const HomePage: React.FC = () => {
  const [scaleId, setScaleId] = useState('vtu');
  const schema = useMemo(() => jsonLd(seoPage('/')!), []);


  return (
    <>
      <MetaTags
        title="GradeForge | SGPA and CGPA Calculator"
        description="Calculate credit-weighted SGPA and CGPA with VTU, Anna University, KTU, Mumbai University, 4.0 GPA, or custom grading scales. Fast, private, browser-local."
        canonicalPath="/"
        schema={schema}
      />

      <main className="landing">
        <HeroPhotos id={scaleId} />
        {/* Hero Section */}
        <section className="intro">
          <a href="#scales" className="eyebrow inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-gpblue tracking-widest uppercase mb-4">
             <span data-cms="home.hero.eyebrow">{siteText('home.hero.eyebrow', '18 grading scales')}</span><ArrowRight size={14}/>
          </a>
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-bold text-ink leading-tight tracking-tight mb-6">
            <span data-cms="home.hero.title">{siteText('home.hero.title', 'Your semester grades, in one place')}</span>
          </h1>
          <p className="text-gpmuted text-lg sm:text-xl max-w-2xl leading-relaxed mb-8">
            <span data-cms="home.hero.subtitle">{siteText('home.hero.subtitle', 'Calculate SGPA and CGPA, check how each subject affects your average and plan your next semester. Your grades stay in this browser.')}</span>
          </p>
          <div className="flex flex-wrap items-center gap-3.5">
            <Link
              to="/calculator"
              className="inline-flex items-center gap-2 px-6 py-3 border border-gpblue bg-gpblue text-white font-bold text-sm sm:text-base hover:opacity-90 transition-opacity shadow-sm"
            >
              <span data-cms="home.hero.cta">{siteText('home.hero.cta', 'Open calculator')}</span> <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/docs"
              className="inline-flex items-center gap-2 px-6 py-3 border border-gpline bg-paper text-ink font-bold text-sm sm:text-base hover:bg-gpwash transition-colors"
            >
              <span data-cms="home.hero.secondaryCta">{siteText('home.hero.secondaryCta', 'Read the docs')}</span>
            </Link>
          </div>
        </section>

        <GradePreview id={scaleId} onSelect={setScaleId} />
        <section id="scales" className="scale-band">
          <h2>Supported grading scales</h2>
          <div>{[['Presidency', '/presidency-university-cgpa-calculator'], ['VTU', '/vtu-sgpa-calculator'], ['Anna University'], ['MIT', '/mit-gpa-calculator'], ['US 4.0', '/us-gpa-calculator'], ['ECTS']].map(([label, to]) =>
            <strong key={label}>{to ? <Link to={to}>{label}</Link> : label}</strong>)}</div>
          <Link to="/docs#grading-scales">View all scales and formulas →</Link>
          <p className="guides">{landingPages.filter(p => !p.path.includes('calculator')).map(p => <Link key={p.path} to={p.path}>{p.h1} →</Link>)}</p>
        </section>
        <h2 className="section-heading">How GradeForge works</h2>
        <section className="steps">
          <article className="p-8 bg-paper">
            <span className="text-gpblue font-mono font-semibold text-xs tracking-wider">01</span>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-ink mt-2 mb-2"><span data-cms="home.steps.1.title">{siteText('home.steps.1.title', 'Choose a scale')}</span></h2>
            <p className="text-gpmuted text-sm leading-relaxed m-0">
              <span data-cms="home.steps.1.body">{siteText('home.steps.1.body', 'Match the grade letters and points to your university handbook. You can also build your own scale.')}</span>
            </p>
          </article>

          <article className="p-8 bg-paper">
            <span className="text-gpblue font-mono font-semibold text-xs tracking-wider">02</span>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-ink mt-2 mb-2"><span data-cms="home.steps.2.title">{siteText('home.steps.2.title', 'Add your subjects')}</span></h2>
            <p className="text-gpmuted text-sm leading-relaxed m-0">
              <span data-cms="home.steps.2.body">{siteText('home.steps.2.body', 'Enter the credits and grade for each subject. A four-credit course counts twice as much as a two-credit one.')}</span>
            </p>
          </article>

          <article className="p-8 bg-paper">
            <span className="text-gpblue font-mono font-semibold text-xs tracking-wider">03</span>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-ink mt-2 mb-2"><span data-cms="home.steps.3.title">{siteText('home.steps.3.title', 'Check your results')}</span></h2>
            <p className="text-gpmuted text-sm leading-relaxed m-0">
              <span data-cms="home.steps.3.body">{siteText('home.steps.3.body', 'See your semester GPA and cumulative GPA together. Change a grade to test a different outcome.')}</span>
            </p>
          </article>
        </section>
        <DemoLoop demo="02-how-it-works" className="steps-demo" alt="Choose VTU and add three courses. The semester GPA is 97 grade points divided by 11 credits, or 8.82." />

        {/* Feature Highlights Bento */}
        <section className="features">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-xs font-mono uppercase tracking-widest text-gpblue font-semibold mb-1">
              <span data-cms="home.features.eyebrow">{siteText('home.features.eyebrow', 'Inside the calculator')}</span>
            </p>
            <h2 className="text-3xl font-serif font-bold text-ink">
              <span data-cms="home.features.title">{siteText('home.features.title', 'What you can do with GradeForge')}</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-6 border border-gpline bg-paper space-y-2">
              <div className="w-9 h-9 flex items-center justify-center bg-gpwash text-gpblue mb-3">
                <DemoLoop demo="04-target-cgpa" compact className="feature-demo" alt="With 40 credits at 7.50, averaging 8.50 for the next 40 credits reaches a CGPA of 8.00." />
              </div>
              <h3 className="text-lg font-serif font-bold text-ink m-0"><span data-cms="home.features.1.title">{siteText('home.features.1.title', 'Plan for a target GPA')}</span></h3>
              <p className="text-gpmuted text-xs sm:text-sm leading-relaxed m-0">
                <span data-cms="home.features.1.body">{siteText('home.features.1.body', 'Enter the CGPA you want and your remaining credits. See the average you need to reach it.')}</span>
              </p>
            </div>

            <div className="p-6 border border-gpline bg-paper space-y-2">
              <div className="w-9 h-9 flex items-center justify-center bg-gpwash text-gpblue mb-3">
                <div className="mini"><ShieldCheck size={26}/><strong>Saved here</strong><small>Local browser storage</small><div className="mini-line">Semester 1 <b>✓ Saved</b></div><div className="mini-line">Semester 2 <b>✓ Saved</b></div></div>
              </div>
              <h3 className="text-lg font-serif font-bold text-ink m-0"><span data-cms="home.features.2.title">{siteText('home.features.2.title', 'Pick up where you left off')}</span></h3>
              <p className="text-gpmuted text-xs sm:text-sm leading-relaxed m-0">
                <span data-cms="home.features.2.body">{siteText('home.features.2.body', "Your browser saves your semesters on this device. Download a backup before switching browsers or clearing site data.")}</span>
              </p>
            </div>

            <div className="p-6 border border-gpline bg-paper space-y-2">
              <div className="w-9 h-9 flex items-center justify-center bg-gpwash text-gpblue mb-3">
                <DemoLoop demo="03-grade-simulator" compact className="feature-demo" alt="Changing the Physics grade from C to A raises the VTU semester GPA from 8.82 to 9.36." />
              </div>
              <h3 className="text-lg font-serif font-bold text-ink m-0"><span data-cms="home.features.3.title">{siteText('home.features.3.title', 'Use your grading system')}</span></h3>
              <p className="text-gpmuted text-xs sm:text-sm leading-relaxed m-0">
                <span data-cms="home.features.3.body">{siteText('home.features.3.body', 'Choose from 18 scales, including Presidency University and MIT. Check the point values or make a custom scale.')}</span>
              </p>
            </div>

            <div className="p-6 border border-gpline bg-paper space-y-2">
              <div className="w-9 h-9 flex items-center justify-center bg-gpwash text-gpblue mb-3">
                <div className="mini"><BookOpen size={26}/><strong>Semester 01</strong><small>Print   /   CSV   /   JSON</small><div className="mini-line">Mathematics <b>4 credits</b></div><div className="mini-line">Physics <b>3 credits</b></div></div>
              </div>
              <h3 className="text-lg font-serif font-bold text-ink m-0"><span data-cms="home.features.4.title">{siteText('home.features.4.title', 'Keep a copy')}</span></h3>
              <p className="text-xs sm:text-sm text-gpmuted leading-relaxed m-0">
                <span data-cms="home.features.4.body">{siteText('home.features.4.body', 'Print an unofficial report, export a spreadsheet or save a JSON backup to open on another device.')}</span>
              </p>
            </div>
          </div>
        </section>

        <section className="questions">
          <h2 className="section-heading">Common questions</h2>
          {homeFaqs.map(f => <details key={f.q}><summary>{f.q}</summary>{f.a}{f.link && <> <Link to={f.link.to}>{f.link.label}</Link>.</>}</details>)}
        </section>
        <section className="closing" aria-labelledby="closing-title">
          <h2 id="closing-title">
            <span data-cms="home.final.title">{siteText('home.final.title', 'How did your semester go?')}</span>
          </h2>
          <p className="text-gpmuted text-sm max-w-md mx-auto mb-6">
            <span data-cms="home.final.body">{siteText('home.final.body', 'Enter your credits and grades to see your semester GPA, then download a PDF of your results.')}</span>
          </p>
          <Link
            to="/calculator"
            className="inline-flex items-center gap-2 px-6 py-3 border border-gpblue bg-gpblue text-white font-bold text-sm hover:opacity-90 shadow-sm"
          >
            <span data-cms="home.final.cta">{siteText('home.final.cta', 'Calculate my GPA')}</span> <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </main>
    </>
  );
};
