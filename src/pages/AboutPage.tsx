import React from 'react';
import { siteEntry, siteText } from '../utils/siteContent';
import { MetaTags } from '../components/seo/MetaTags';
import { Shield, EyeOff, BookOpen, Sparkles, ExternalLink } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About GradeForge',
    url: 'https://gradeforge.poorvithmp.com/about',
    description: 'GradeForge is an academic notebook for calculating SGPA and CGPA with full browser-local privacy.',
    author: {
      '@type': 'Person',
      name: 'Poorvith M P',
      url: 'https://poorvithmp.com',
    },
  };

  return (
    <>
      <MetaTags
        title="About — GradeForge"
        description="Learn about GradeForge, its privacy-first browser-local architecture, and why it was built as an academic notebook for students."
        canonicalPath="/about"
        schema={schema}
      />

      <main className="w-[min(1100px,90vw)] mx-auto py-8 sm:py-12">
        <section className="max-w-3xl mb-12">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-gpblue mb-1">
            <span data-cms="about.eyebrow">{siteText('about.eyebrow', 'About GradeForge')}</span>
          </p>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-ink tracking-tight mb-6">
            <span data-cms="about.title">{siteText('about.title', 'An academic notebook for grade points.')}</span>
          </h1>
          <p className="text-gpmuted text-base sm:text-lg leading-relaxed mb-4">
            <span data-cms="about.intro">{siteText('about.intro', 'I built GradeForge for students who want a calculation they can repeat, inspect, and trust without having to configure a new spreadsheet every semester or hand their academic records to proprietary portals.')}</span>
          </p>
        </section>

        {/* Core Principles */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-16">
          <div className="p-6 border border-gpline bg-paper space-y-2">
            <div className="flex items-center gap-2 text-gpblue font-bold font-mono text-sm">
              <EyeOff className="w-4 h-4" /> <span data-cms="about.principles.1.title">{siteText('about.principles.1.title', 'Privacy-First by Design')}</span>
            </div>
            <p className="text-gpmuted text-xs sm:text-sm leading-relaxed m-0">
              <span data-cms="about.principles.1.body">{siteText('about.principles.1.body', "GradeForge does not require an account or login. Your course names, credits, grades, and custom grading schemes are stored in your device's browser local storage.")}</span>
            </p>
          </div>

          <div className="p-6 border border-gpline bg-paper space-y-2">
            <div className="flex items-center gap-2 text-gpblue font-bold font-mono text-sm">
              <BookOpen className="w-4 h-4" /> <span data-cms="about.principles.2.title">{siteText('about.principles.2.title', 'Repeatable & Inspectable')}</span>
            </div>
            <p className="text-gpmuted text-xs sm:text-sm leading-relaxed m-0">
              <span data-cms="about.principles.2.body">{siteText('about.principles.2.body', 'Formulas strictly adhere to credit-weighted summation standards used by UGC, AICTE, VTU, Anna University, and global universities.')}</span>
            </p>
          </div>

          <div className="p-6 border border-gpline bg-paper space-y-2">
            <div className="flex items-center gap-2 text-gpblue font-bold font-mono text-sm">
              <SlidersIcon className="w-4 h-4" /> <span data-cms="about.principles.3.title">{siteText('about.principles.3.title', 'Fully Customizable Schemes')}</span>
            </div>
            <p className="text-gpmuted text-xs sm:text-sm leading-relaxed m-0">
              <span data-cms="about.principles.3.body">{siteText('about.principles.3.body', 'Institutions change their grade point scales over time. If your university uses custom grade boundaries (e.g., S=10 or O=10 or 4.0 GPA), you can configure and save your custom scale.')}</span>
            </p>
          </div>

          <div className="p-6 border border-gpline bg-paper space-y-2">
            <div className="flex items-center gap-2 text-gpblue font-bold font-mono text-sm">
              <Shield className="w-4 h-4" /> <span data-cms="about.principles.4.title">{siteText('about.principles.4.title', 'Zero Ads, Zero Bloat')}</span>
            </div>
            <p className="text-gpmuted text-xs sm:text-sm leading-relaxed m-0">
              <span data-cms="about.principles.4.body">{siteText('about.principles.4.body', 'Built as a focused tool with an academic editorial design. No pop-up advertisements, trackers, or paywalls.')}</span>
            </p>
          </div>
        </section>

        {/* Creator Section */}
        <section className="p-8 border border-gpline bg-paper max-w-3xl">
          <h2 className="text-2xl font-serif font-bold text-ink mb-3"><span data-cms="about.author.title">{siteText('about.author.title', 'About the Author')}</span></h2>
          <p data-cms="about.author.body" className="text-gpmuted text-sm leading-relaxed mb-4">
            {siteEntry('about.author.body') ?? (
              <>GradeForge was conceptualized and developed by <strong>Poorvith M P</strong>. It is open source and freely accessible to students and educators worldwide.</>
            )}
          </p>
          <div className="flex flex-wrap gap-4 pt-2 font-mono text-xs font-semibold">
            <a
              href="https://poorvithmp.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-gpblue hover:underline"
            >
              Portfolio Website <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://github.com/poorvith-mp/gradeforge"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-gpblue hover:underline"
            >
              GitHub Repository <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>
      </main>
    </>
  );
};

const SlidersIcon: React.FC<{ className?: string }> = ({ className }) => (
  <Sparkles className={className} />
);
