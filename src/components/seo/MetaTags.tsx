import React, { useEffect } from 'react';
import { siteText } from '../../utils/siteContent';
import { cardImage, seoPage } from '../../seo/pages';

interface MetaTagsProps {
  title: string;
  description: string;
  canonicalPath?: string;
  schema?: Record<string, unknown>;
}

export const MetaTags: React.FC<MetaTagsProps> = ({
  title: defaultTitle,
  description: defaultDescription,
  canonicalPath = '',
  schema,
}) => {
  // Published page titles and descriptions (keys `page:<path>:title` / `:description`) win over the built-in text.
  const page = canonicalPath || '/';
  const title = siteText(`page:${page}:title`, defaultTitle);
  const description = siteText(`page:${page}:description`, defaultDescription);

  useEffect(() => {
    // 1. Set Title
    document.title = title;

    // 2. Set Meta Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    // 3. Set Canonical Link
    const fullCanonicalUrl = `https://gradeforge.poorvithmp.com${canonicalPath}`;
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', fullCanonicalUrl);

    // 4. Set OpenGraph tags
    const updateOG = (property: string, content: string) => {
      let og = document.querySelector(`meta[property="${property}"]`);
      if (!og) {
        og = document.createElement('meta');
        og.setAttribute('property', property);
        document.head.appendChild(og);
      }
      og.setAttribute('content', content);
    };

    updateOG('og:title', title);
    updateOG('og:description', description);
    updateOG('og:url', fullCanonicalUrl);

    // Social card for this page (public/social/). og:* uses property=, twitter:* uses name=.
    const card = seoPage(page)?.card ?? 'home';
    updateOG('og:image', cardImage(card, 'og'));
    const twitter = (name: string, content: string) => {
      let tag = document.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('name', name);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };
    twitter('twitter:title', title);
    twitter('twitter:description', description);
    twitter('twitter:image', cardImage(card, 'x'));

    // 5. Update / Inject JSON-LD Schema
    const existingSchemaScript = document.getElementById('route-jsonld-schema');
    if (existingSchemaScript) {
      existingSchemaScript.remove();
    }

    if (schema) {
      const script = document.createElement('script');
      script.id = 'route-jsonld-schema';
      script.type = 'application/ld+json';
      script.text = JSON.stringify(schema);
      document.head.appendChild(script);
    }
  }, [title, description, canonicalPath, page, schema]);

  return null;
};
