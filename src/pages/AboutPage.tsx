import React from 'react';
import { siteText } from '../utils/siteContent';
import { MetaTags } from '../components/seo/MetaTags';
import { Link } from 'react-router-dom';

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
        title="About | GradeForge"
        description="Learn about GradeForge, its privacy-first browser-local architecture, and why it was built as an academic notebook for students."
        canonicalPath="/about"
        schema={schema}
      />

      <main className="story">
        <div className="story-lead">
          <span><span data-cms="about.eyebrow">{siteText('about.eyebrow', 'About GradeForge')}</span></span>
          <h1><span data-cms="about.title">{siteText('about.title', 'Where did my GPA come from?')}</span></h1>
          <p><span data-cms="about.intro">{siteText('about.intro', 'A four-credit course can move your average twice as much as a two-credit lab. I built GradeForge so you can see that calculation, check it against your grade sheet and plan your next semester.')}</span></p>
        </div>
        <div className="maker">
          <img src="/poorvith.webp" alt="Poorvith M P" width="800" height="450"/>
          <div>
            <h2><span data-cms="about.author.title">{siteText('about.author.title', 'Hi, I’m Poorvith M P.')}</span></h2>
            <p><span data-cms="about.author.body">{siteText('about.author.body', 'I’m a B.Tech computer science student and a Product and Technology Intern at Canvas. I build tools for problems I run into, contribute to open source and write about what broke along the way.')}</span></p>
            <a href="https://poorvithmp.com/about">Read my story ↗</a>
          </div>
        </div>
        <div className="story-grid">
          <article><h3><span data-cms="about.principles.1.title">{siteText('about.principles.1.title', 'Keep your grades private')}</span></h3><p><span data-cms="about.principles.1.body">{siteText('about.principles.1.body', 'You can start without an account. Your grades stay in this browser unless you choose to export or share them.')}</span></p></article>
          <article><h3><span data-cms="about.principles.2.title">{siteText('about.principles.2.title', 'Check the arithmetic')}</span></h3><p><span data-cms="about.principles.2.body">{siteText('about.principles.2.body', 'Open the calculation below your result to see which subjects counted and how their credits affected your average.')}</span></p></article>
          <article><h3><span data-cms="about.principles.3.title">{siteText('about.principles.3.title', 'Use your own scale')}</span></h3><p><span data-cms="about.principles.3.body">{siteText('about.principles.3.body', 'Pick a university preset or enter the grade letters and points from your handbook.')}</span></p></article>
          <article><h3><span data-cms="about.principles.4.title">{siteText('about.principles.4.title', 'Take your work with you')}</span></h3><p><span data-cms="about.principles.4.body">{siteText('about.principles.4.body', 'Download a backup before changing devices or print an unofficial summary for your records.')}</span></p></article>
        </div>
        <Link className="guide-link" to="/docs#guide">See a worked example →</Link>
      </main>
    </>
  );
};
