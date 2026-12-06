// GradeForge Worker: the site kit runs in front of the static assets in dist/.
// worker/site-kit.js is a verbatim copy of the admin repo's site-kit/site-kit.js. Never edit it here.
import { createSiteKit } from './site-kit.js';

const kit = createSiteKit({
  siteId: 'gradeforge',
  siteName: 'GradeForge',
  // Only the outside origins the site really loads (docs/checklists/security.md has the inventory).
  csp: {
    style: ['https://fonts.googleapis.com'], // Google Fonts stylesheet (@import in src/index.css)
    font: ['https://fonts.gstatic.com'], // Google Fonts files
  },
});

export default {
  fetch: (req, env, ctx) => kit.handle(req, env, ctx, () => env.ASSETS.fetch(req)),
};
