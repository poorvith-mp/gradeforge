import React from 'react';
import { siteText } from '../utils/siteContent';
import { MetaTags } from '../components/seo/MetaTags';
import { Mail, GitPullRequest, MessageSquare, ExternalLink } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'GradeForge Support & Contact',
    url: 'https://gradeforge.poorvithmp.com/contact',
    description: 'Get in touch for questions, university scale requests, and feedback about GradeForge.',
    author: {
      '@type': 'Person',
      name: 'Poorvith M P',
      url: 'https://poorvithmp.com',
    },
  };

  return (
    <>
      <MetaTags
        title="Support & Feedback — GradeForge"
        description="Get in touch, suggest university grading schemes, report bugs, or give feedback on GradeForge."
        canonicalPath="/contact"
        schema={schema}
      />

      <main className="w-[min(1100px,90vw)] mx-auto py-8 sm:py-12">
        <section className="max-w-3xl mb-12">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-gpblue mb-1">
            <span data-cms="contact.eyebrow">{siteText('contact.eyebrow', 'Support & Feedback')}</span>
          </p>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-ink tracking-tight mb-6">
            <span data-cms="contact.title">{siteText('contact.title', 'Get in touch.')}</span>
          </h1>
          <p className="text-gpmuted text-base sm:text-lg leading-relaxed">
            <span data-cms="contact.intro">{siteText('contact.intro', "Have a question, feedback, or want to see your university's official grading scheme included as a built-in preset? Reach out anytime.")}</span>
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mb-12">
          <div className="p-6 border border-gpline bg-paper space-y-3">
            <div className="flex items-center gap-2 text-gpblue font-bold text-base font-serif">
              <GitPullRequest className="w-5 h-5" /> <span data-cms="contact.github.title">{siteText('contact.github.title', 'GitHub Issues & PRs')}</span>
            </div>
            <p className="text-xs sm:text-sm text-gpmuted leading-relaxed m-0">
              <span data-cms="contact.github.body">{siteText('contact.github.body', 'Found a bug or want to propose a new official preset? Open an issue or pull request on GitHub.')}</span>
            </p>
            <a
              href="https://github.com/poorvith-mp/gradeforge/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-gpblue hover:underline pt-2"
            >
              <span data-cms="contact.github.cta">{siteText('contact.github.cta', 'Open GitHub Issues')}</span> <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="p-6 border border-gpline bg-paper space-y-3">
            <div className="flex items-center gap-2 text-gpblue font-bold text-base font-serif">
              <Mail className="w-5 h-5" /> <span data-cms="contact.direct.title">{siteText('contact.direct.title', 'Direct Contact')}</span>
            </div>
            <p className="text-xs sm:text-sm text-gpmuted leading-relaxed m-0">
              <span data-cms="contact.direct.body">{siteText('contact.direct.body', 'For general inquiries, reach out through my personal website or contact email.')}</span>
            </p>
            <a
              href="https://poorvithmp.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-gpblue hover:underline pt-2"
            >
              <span data-cms="contact.direct.cta">{siteText('contact.direct.cta', 'Visit poorvithmp.com')}</span> <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>

        <section className="p-6 border border-gpline bg-gpwash/40 max-w-3xl">
          <div className="flex items-center gap-2 text-ink font-serif font-bold text-base mb-1.5">
            <MessageSquare className="w-4 h-4 text-gpblue" /> <span data-cms="contact.preset.title">{siteText('contact.preset.title', 'Requesting a University Preset')}</span>
          </div>
          <p className="text-xs text-gpmuted leading-relaxed m-0">
            <span data-cms="contact.preset.body">{siteText('contact.preset.body', 'When requesting a preset, please provide the university name, grading scale (e.g. 10-point CBCS), letter grades, and their exact official grade points.')}</span>
          </p>
        </section>
      </main>
    </>
  );
};
