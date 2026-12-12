// Business details used across the whole site. Change them here, not in templates.

const vercelEnv = process.env.VERCEL_ENV;
const branchUrl = process.env.VERCEL_BRANCH_URL;

export default {
  name: "Accounteque Services, Inc",
  shortName: "Accounteque Services",
  tagline: "Experienced Accountants",
  url: "https://www.actq.com",

  // Where FormSubmit sends people after they submit (it needs an absolute URL).
  // Preview deploys send people back to the preview, production to actq.com.
  origin: vercelEnv === "preview" && branchUrl ? `https://${branchUrl}` : "https://www.actq.com",

  phone: "847-768-9100",
  phoneHref: "tel:+18477689100",
  fax: "847-890-6523",
  email: "help@actq.com",
  newsletterEmail: "na@actq.com",

  address: {
    street: "", // TODO: add the office street address (helps local search) or leave blank to hide it
    locality: "Northbrook",
    region: "IL",
    postalCode: "60062",
  },

  // TODO: office hours, e.g. [{ days: "Mon–Fri", hours: "9am–5pm" }]. Hidden while empty.
  hours: [],

  // TODO: fill in to show a "Meet your accountant" section on the About page. Hidden while null.
  // e.g. { name: "", title: "", credentials: "", bio: "", photo: "owner.jpg" } (photo goes in src/photos/)
  owner: null,

  portalUrl: "https://actq.taxdome.com",
  formEndpoint: "https://formsubmit.co/6d1857b5ba45aa6ed6b38b99faa75562",
  affiliate: {
    name: "1040.com",
    url: "https://www.1040.com/?did=137667",
  },

  nav: [
    { label: "Home", href: "/" },
    { label: "Services", href: "/services/" },
    { label: "Calculators", href: "/calculators/" },
    { label: "About", href: "/about/" },
    { label: "Contact", href: "/contact/" },
  ],

  // Cache-busting token for CSS/JS URLs (served with a 1-year immutable cache).
  buildId: (process.env.VERCEL_GIT_COMMIT_SHA || Date.now().toString(36)).slice(0, 10),
};
