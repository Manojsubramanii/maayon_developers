// All project info lives here. Add a new object to PROJECTS -> its page appears at /projects/<slug>.
import residences from "@/assets/residences.webp";
import land1 from "@/assets/Residences1.webp";
import facade from "@/assets/facade-detail.webp";
import pic2 from "@/assets/Modern Grey House Facade with Gate.png";

export type IconKey =
  | "temple"
  | "train"
  | "bus"
  | "hospital"
  | "school"
  | "shop"
  | "airport"
  | "place"
  | "road"
  | "bricks"
  | "shield"
  | "documents"
  | "water"
  | "power"
  | "green";

export type Nearby = {
  place: string;
  mins: number;
  km: number; // approximate distance in kilometres
  icon: IconKey;
  query?: string;
};

export type Project = {
  slug: string;
  n: string;
  name: string;
  loc: string;
  status: string;
  line: string;
  img: string;
  tagline: string;
  overview: string;
  facts: { label: string; value: string }[];
  nearby: Nearby[];
  features: { text: string; icon: IconKey }[];
  gallery: string[];
  address?: string;
  mapQuery?: string;
  /** PDF brochure. Put the file in public/brochures/ and use "/brochures/<name>.pdf", or use a full https link. */
  brochure?: string;
  /** Optional list of construction materials shown on the project page. */
  materials?: string[] | undefined;
};

const FEATURES: Project["features"] = [
  { icon: "road", text: "Well-planned roads and traffic layout" },
  { icon: "bricks", text: "High-quality construction materials" },
  { icon: "shield", text: "Safe and secure living environment" },
  { icon: "documents", text: "Complete legal documents and registrations" },
];

export const PROJECTS: Project[] = [
  {
    slug: "krishna-gardens",
    n: "01",
    name: "Krishna Gardens",
    loc: "Trichy",
    status: "Completed",
    line: "Land, planned for generations.",
    img: land1,
    tagline: "Land, planned for generations.",
    overview:
      "Krishna Gardens is a completed plotted development by Maayon Developers in Trichy — land laid out to be built on, lived on and passed down.",
    facts: [
      { label: "Type", value: "Residential plots" },
      { label: "Handover", value: "Completed" },
    ],
    nearby: [
      { place: "Srirangam Railway Station", mins: 1, km: 0.5, icon: "train" },
      { place: "Thiruvanaikaval", mins: 1.5, km: 0.8, icon: "temple" },
    ],
    features: FEATURES,
    gallery: [land1, pic2],
    address: "Navaneetha Krishna Garden, Tiruchirappalli",
    mapQuery: "Navaneetha Krishna Garden, Tiruchirappalli, Tamil Nadu",
  },
  {
    slug: "kailash-avenue",
    n: "02",
    name: "Kailash Avenue",
    loc: "Trichy",
    status: "Ongoing",
    line: "Now shaping quality homes in Kondayampettai Agraharam.",
    img: residences,
    tagline: "Quality homes, now taking shape.",
    overview:
      "Kailash Avenue is a thoughtfully planned residential development in Kondayampettai Agraharam, Thiruvanaikovil — homes planned around light, ventilation and everyday comfort." +
      "\n\n" +
      "With over 20 years of experience and 400+ homes built, Anjana Builders brings a wealth of knowledge and an established track record in construction. In collaboration with Maayon Developers, Kailash Avenue brings together two organisations with a shared vision of creating quality spaces and meaningful developments." +
      "\n\n" +
      "Every home is designed with equal weight on architecture and construction quality — planned around natural light, ventilation, efficient use of space, the daily lifestyle of the family and future needs. From Vastu-compliant spatial planning to careful material selection and on-site supervision, each decision is guided by how your family will live, grow and thrive." +
      "\n\n" +
      "A collaboration built on experience, shared values and a vision for the future.",
    facts: [
      { label: "Type", value: "Plots & homes" },
      { label: "Plot size", value: "From 1,000 sq. ft." },
      { label: "Home loan", value: "Assistance available" },
      { label: "Ideal for", value: "Dream home · Investment · Retirement home" },
      { label: "In collaboration with", value: "Anjana Builders" },
      { label: "Builder's experience", value: "20+ years · 400+ homes" },
      { label: "Possession", value: "On request" },
    ],
    nearby: [
      { place: "Thiruvanaikovil Temple", mins: 2, km: 1, icon: "temple" },
      { place: "Srirangam Railway Station", mins: 7, km: 3.5, icon: "train" },
      { place: "T.V. Kovil Bus Stop", mins: 3, km: 1.5, icon: "bus" },
      { place: "National Highway", mins: 2, km: 1, icon: "road" },
    ],
    features: [
      { icon: "road", text: "Well-planned facilities for smooth commuting and connectivity" },
      { icon: "shield", text: "Secure and peaceful residential environment" },
      { icon: "place", text: "Thoughtfully planned residential layout" },
      {
        icon: "bricks",
        text: "High-grade construction materials selected for long-lasting durability",
      },
      { icon: "documents", text: "Complete legal documentation and registration support" },
      { icon: "shield", text: "Transparent process and timely handover" },
    ],
    materials: [
      "Red chamber bricks",
      "550-grade steel bars",
      "African teak wood frames",
      "FRLS wiring system",
      "Vitrified flooring and granite kitchen countertops",
      "Waterproofing and weathering course for roofs, sunken toilets and tank areas",
    ],
    gallery: [residences],
    address: "Kondayampettai Agraharam, Trichy",
    mapQuery: "Kondayampettai, Tiruchirappalli, Tamil Nadu",
    brochure: "/brochures/kailash-avenue.pdf",
  },
];

export const getProject = (slug: string) => PROJECTS.find((p) => p.slug === slug);
