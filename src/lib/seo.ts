export const ORG_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: "Maayon Developers",
  description:
    "Maayon Developers builds thoughtfully planned individual homes, residential plots, apartments, and home renovations in Trichy, Tamil Nadu.",
  areaServed: {
    "@type": "City",
    name: "Tiruchirappalli",
    addressRegion: "Tamil Nadu",
    addressCountry: "IN",
  },
  telephone: "+91-98912-27010",
  email: "maayondevelopers@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Tiruchirappalli",
    addressRegion: "Tamil Nadu",
    addressCountry: "IN",
  },
};

export const HOME_FAQ_ITEMS = [
  {
    q: "What types of properties does Maayon Developers offer in Trichy?",
    a: "Maayon Developers offers individual homes starting from 1,000 sq ft, DTCP/clear-title residential plots, premium apartments, and full home renovations across Trichy, Tamil Nadu.",
  },
  {
    q: "What are the current and completed projects by Maayon Developers?",
    a: "Kailash Avenue in Kondayampettai Agraharam, Trichy is our ongoing residential home project, and Krishna Gardens on Palakkarai Road, Tiruchirappalli is our completed plotted development.",
  },
  {
    q: "Does Maayon Developers provide home loan assistance and legal documentation?",
    a: "Yes. Every Maayon project includes complete legal documentation, clear titles, transparent registration support, and dedicated home loan assistance.",
  },
];

export const HOME_FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};
