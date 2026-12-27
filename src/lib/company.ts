export interface CompanyPhone {
  display: string;
  href: string;
  whatsappHref: string;
  /** Shows the prepared WhatsApp click-to-chat icon link alongside this number. */
  whatsappEnabled: boolean;
  /**
   * Set to true ONLY after Maasati Services confirms this number is registered on WhatsApp.
   * Controls the floating WhatsApp action button.
   */
  whatsappConfirmed: boolean;
}

const WHATSAPP_PREFILL = encodeURIComponent(
  "Hello Maasati Services, I would like to enquire about your manpower and staffing services."
);

export const COMPANY = {
  name: "Maasati Services",
  tagline: "Right People. Right Skills. Reliable Workforce.",
  description:
    "Manpower supply, full-time staffing, and contractual workforce solutions for commercial, industrial, and corporate establishments.",
  phones: [
    {
      display: "+91 8999164349",
      href: "tel:+918999164349",
      whatsappHref: `https://wa.me/918999164349?text=${WHATSAPP_PREFILL}`,
      whatsappEnabled: true,
      whatsappConfirmed: false,
    },
  ] as readonly CompanyPhone[],
  email: {
    display: "servicesmaasati@gmail.com",
    href: "mailto:servicesmaasati@gmail.com",
  },
  shortLocation: "Boisar, Palghar, Maharashtra",
  address:
    "K1 Shivam Apt, Ostwal Empire, Navapur Rd. Boisar W, Tal & Dist: Palghar, Maharashtra, India.",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=K1+Shivam+Apt,+Ostwal+Empire,+Navapur+Rd,+Boisar+W,+Palghar,+Maharashtra,+India",
} as const;

export const NAV_LINKS = [
  { label: "Home", href: "#home", id: "home" },
  { label: "About Us", href: "#about", id: "about" },
  { label: "Services", href: "#services", id: "services" },
  { label: "Industries", href: "#industries", id: "industries" },
  { label: "Staffing Solutions", href: "#staffing", id: "staffing" },
  { label: "Contact Us", href: "#contact", id: "contact" },
] as const;

export interface ServiceItem {
  id: string;
  title: string;
  shortLabel: string;
  description: string;
  highlights: string[];
  iconName: "users" | "wrench" | "award" | "briefcase" | "file-check";
}

export const SERVICES: ServiceItem[] = [
  {
    id: "unskilled-manpower",
    title: "Unskilled Manpower",
    shortLabel: "Unskilled",
    description:
      "General workforce supply supporting everyday operational, housekeeping, material handling, and foundational site activities across commercial and industrial premises.",
    highlights: ["Facility & site support", "Material handling & loading"],
    iconName: "users",
  },
  {
    id: "semi-skilled-manpower",
    title: "Semi-Skilled Manpower",
    shortLabel: "Semi-Skilled",
    description:
      "Dependable personnel with practical operational familiarity for assembly assistance, routine equipment support, packaging, and structured floor workflows.",
    highlights: ["Operational assistance", "Process & line support"],
    iconName: "wrench",
  },
  {
    id: "skilled-manpower",
    title: "Skilled Manpower",
    shortLabel: "Skilled",
    description:
      "Role-specific technical and trade personnel suited for specialized industrial, maintenance, electrical, mechanical, and precision workplace requirements.",
    highlights: ["Technical & trade roles", "Specialized operations"],
    iconName: "award",
  },
  {
    id: "full-time-staffing",
    title: "Full-Time Staffing",
    shortLabel: "Full-Time",
    description:
      "Dedicated staffing support to help establishments identify and hire permanent personnel across operational, administrative, professional, and leadership functions.",
    highlights: ["Permanent role hiring", "Multi-level staffing"],
    iconName: "briefcase",
  },
  {
    id: "contractual-manpower",
    title: "Contractual Manpower Services",
    shortLabel: "Contractual",
    description:
      "Structured contractual workforce arrangements designed for commercial, industrial, and corporate establishments with evolving operational staffing needs.",
    highlights: ["Contract-based deployment", "Commercial & industrial sites"],
    iconName: "file-check",
  },
];

export interface IndustryItem {
  id: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  focusAreas: string[];
}

export const INDUSTRIES: IndustryItem[] = [
  {
    id: "commercial",
    title: "Commercial Establishments",
    description:
      "Workforce support for day-to-day commercial operations, front-office coordination, facility upkeep, and customer-facing service environments.",
    image: "/images/industry-commercial.jpg",
    alt: "Modern commercial establishment atrium with neatly dressed facility operations staff",
    focusAreas: ["Facility operations", "Support staff", "Front-desk coordination"],
  },
  {
    id: "industrial",
    title: "Industrial Units",
    description:
      "Manpower supply across unskilled, semi-skilled, and skilled tiers tailored to manufacturing floors, plant operations, and industrial workflows.",
    image: "/images/industry-industrial.jpg",
    alt: "Two skilled technicians wearing safety gear inspecting precision equipment on an organized industrial floor",
    focusAreas: ["Production support", "Technical trades", "Contractual crews"],
  },
  {
    id: "corporate",
    title: "Corporate Offices",
    description:
      "Full-time and contractual staffing for administrative departments, business operations, white-collar professionals, and senior leadership roles.",
    image: "/images/industry-corporate.jpg",
    alt: "Corporate professionals collaborating in a bright modern glass-walled office",
    focusAreas: ["White-collar roles", "Administrative teams", "Leadership hiring"],
  },
];

export interface StaffingCategory {
  id: string;
  tier: string;
  title: string;
  description: string;
  roles: string[];
  accent: "navy" | "orange";
}

export const STAFFING_CATEGORIES: StaffingCategory[] = [
  {
    id: "blue-collar",
    tier: "01",
    title: "Blue-Collar Workforce",
    description:
      "Hands-on operational personnel across unskilled, semi-skilled, and skilled requirements for industrial units and commercial sites.",
    roles: [
      "General helpers & site support",
      "Machine & line assistants",
      "Skilled technicians & trade staff",
    ],
    accent: "orange",
  },
  {
    id: "white-collar",
    tier: "02",
    title: "White-Collar Professionals",
    description:
      "Functional and office-based professionals supporting business administration, coordination, operations, and corporate departments.",
    roles: [
      "Administrative & operations staff",
      "Departmental executives & specialists",
      "Supervisors & team coordinators",
    ],
    accent: "navy",
  },
  {
    id: "senior-management",
    tier: "03",
    title: "Senior Management & VP-Level Professionals",
    description:
      "Executive-level staffing support for establishments seeking experienced leadership to guide strategy, operations, and organizational growth.",
    roles: [
      "Department heads & directors",
      "Senior operations leadership",
      "Vice President (VP) level roles",
    ],
    accent: "orange",
  },
];

export const WORKFORCE_SOLUTIONS = [
  {
    title: "Multiple Workforce Skill Levels",
    description:
      "From unskilled site support to semi-skilled operators and skilled technical personnel, aligned to each establishment's operational needs.",
    iconName: "layers" as const,
  },
  {
    title: "Full-Time & Contractual Options",
    description:
      "Flexible engagement models covering both permanent full-time staffing and structured contractual manpower requirements.",
    iconName: "repeat" as const,
  },
  {
    title: "Industrial, Commercial & Corporate Scope",
    description:
      "Dedicated focus on serving the practical workforce demands of manufacturing units, commercial establishments, and corporate offices.",
    iconName: "building" as const,
  },
  {
    title: "Across Professional Categories",
    description:
      "Broad staffing coverage spanning blue-collar workforce, white-collar professionals, and senior management & VP-level roles.",
    iconName: "compass" as const,
  },
];

export const ABOUT_HIGHLIGHTS = [
  {
    title: "Workforce Solutions",
    description: "Structured manpower supply aligned with operational requirements.",
  },
  {
    title: "Skill-Level Requirements",
    description: "Coverage spanning unskilled, semi-skilled, and skilled personnel.",
  },
  {
    title: "Full-Time & Contractual Staffing",
    description: "Engagement models suited for permanent and contract-based roles.",
  },
  {
    title: "Blue-Collar & White-Collar Staffing",
    description: "Spanning floor operations, corporate roles, and senior leadership.",
  },
] as const;

export const SERVICE_OPTIONS = SERVICES.map((service) => service.title);

export const INDUSTRY_OPTIONS = [
  "Manufacturing",
  "Industrial",
  "Commercial",
  "Corporate",
  "Logistics & Warehousing",
  "Construction",
  "Other",
] as const;

export const SKILL_CATEGORIES_BY_SERVICE: Record<string, readonly string[]> = {
  "Unskilled Manpower": [
    "General Helpers & Site Support",
    "Housekeeping & Facility Support",
    "Loading, Unloading & Material Handling",
    "Packaging Assistants",
    "Other",
  ],
  "Semi-Skilled Manpower": [
    "Machine & Line Assistants",
    "Assembly & Production Support",
    "Warehouse & Dispatch Support",
    "Quality Check Assistants",
    "Other",
  ],
  "Skilled Manpower": [
    "Technicians & Trade Specialists",
    "Electricians & Maintenance Staff",
    "Fitters, Welders & Fabricators",
    "CNC & Precision Machine Operators",
    "Other",
  ],
  "Full-Time Staffing": [
    "Blue-Collar Workforce",
    "White-Collar Professionals",
    "Supervisors & Team Coordinators",
    "Senior Management & VP-Level Professionals",
    "Other",
  ],
  "Contractual Manpower Services": [
    "Blue-Collar Contractual Workforce",
    "Technical & Maintenance Contract Staff",
    "Administrative & Support Contract Staff",
    "Multi-Category Site Workforce",
    "Other",
  ],
};

export const DEFAULT_SKILL_CATEGORIES = [
  "Blue-Collar Workforce",
  "White-Collar Professionals",
  "Senior Management & VP-Level Professionals",
  "Other",
] as const;
