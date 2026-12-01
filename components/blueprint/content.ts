// Every piece of copy on the Blueprint page, so the section components only describe structure.
export { SKILLS } from "./skills";

export const EMAIL = "bandanairmal@gmail.com";
export const LINKEDIN = "https://www.linkedin.com/in/bandanairmal";
export const GITHUB = "https://github.com/biairmal";
export const AVAILABILITY = "Open to full-time roles & freelance";

// Page order. scene.js reads the same order from the rendered <section>s, so this list is the one place to change it.
export const SECTIONS = [
  { id: "home", label: "Home" },
  { id: "what", label: "What I do" },
  { id: "work", label: "Selected work", short: "Work" },
  { id: "how", label: "How I work" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

export const STATS = [
  { count: 4, unit: "yrs", text: "in the field, building production software" },
  { count: 5, unit: "+", text: "client projects delivered, in banking, payments and education" },
  { count: 102, text: "man-days saved on one release" },
];

export const SERVICES = [
  {
    title: "Software that doesn't break",
    text: "APIs, microservices, event-driven systems and the web apps on top, carrying real money and real records.",
    stack: ".NET Core · Go · Spring Boot · Azure · AWS",
  },
  {
    title: "Old systems, made new",
    text: "Old code gets slow to change and risky to touch. I rewrite it smaller and cleaner, without breaking what customers use today.",
    stack: "Java → Go · design patterns · no single points of failure",
  },
  {
    title: "Work that ships",
    text: "I work side by side with the client's own developers, keep the standards high and speak up early when delivery slips. On some projects, I've led the team too.",
    stack: "Joint teams · Definition of Ready & Done · code review",
  },
];

export type Story = {
  scene: string;
  who: string;
  title: string;
  figure: { prefix?: string; count: number; suffix?: string; unit: string };
  facts: [string, string][];
  problem: string;
  did: string;
  engineers: string;
};

export const STORIES: Story[] = [
  {
    scene: "engine",
    who: "Major Indonesian bank · Mobile banking rewrite · Go, AWS",
    title: "80,000 lines of Java. Now 7,600 of Go.",
    figure: { prefix: "−", count: 90, suffix: "%", unit: "bill payment code" },
    facts: [
      ["102", "man-days saved on one release"],
      ["4 → 1", "services merged"],
      ["0", "outages from the cache"],
    ],
    problem: "Every biller (electricity, phone, water) had its own near-copy of the same logic. One change meant many edits.",
    did: "Rebuilt the shared steps once, as one engine. Custom code stays only where a biller truly differs. A cache that could take the service down now falls back to the database.",
    engineers: "Go, Factory pattern, OpenShift on AWS, Jenkins, Grafana, Amazon S3",
  },
  {
    scene: "hourglass",
    who: "Same bank project · Delivery",
    title: "A rewrite that stopped slipping.",
    figure: { count: 3, unit: "releases shipped" },
    facts: [
      ["Rarely", "work carried over, down from every sprint"],
      ["3", "domains: registration, transfer, bill payment"],
      ["AI", "review checks new Go against old Java"],
    ],
    problem: "Release 1 spilled over every sprint, and estimates missed the real work.",
    did: "Raised the root causes with management and helped fix the process before more coding: a clear Definition of Ready and Done, tighter AI rules, and an automated review against the legacy API.",
    engineers: "Scrum, DoR/DoD, AI steering rules, automated AI code review",
  },
  {
    scene: "events",
    who: "One of Indonesia's largest private universities · Azure",
    title: "University data in sync. Cloud bill down.",
    figure: { count: 1, unit: "building block for every data type" },
    facts: [
      ["Events", "core system → Azure apps"],
      ["Tested", "under load, slow queries tuned"],
      ["Lower", "cost per database operation"],
    ],
    problem: "New Azure apps needed student and course records all the time, and the database charged for every operation.",
    did: "A middle layer picks up each change, reshapes it and passes it on. I designed the data layout so every operation stays cheap.",
    engineers: "Azure Event Hub, reusable base subscriber, Cosmos DB partition keys, JMeter",
  },
];

export const ALSO_SHIPPED = [
  { scene: "bank", title: "Payments platform for a global bank", text: "Indonesian operations, linked to a leading biller aggregator. .NET microservices." },
  { scene: "soleui", title: "SoleUI, one design system built twice", text: "A company-wide design system, built in React and again in Blazor." },
  { scene: "travel", title: "Travel order system", text: "Indonesia's state-owned electricity company. From request to flight booking. Freelance, full-stack." },
  { scene: "contest", title: "Online competition platform", text: "A university-wide competition, run fully online during COVID-19. 17 competitions." },
];

export const STEPS = [
  { tag: "01 · Before code", title: "Plan", quote: "Surprises are cheaper on paper.", text: 'Goal, requirements and risks first, with an agreed "ready" and "done".' },
  { tag: "02 · Small pieces", title: "Build", quote: "Less code beats more code.", text: "Every piece reviewed and tested. I pick the design that removes code." },
  { tag: "03 · Launch day", title: "Ship", quote: "Always a way back.", text: "Automated pipelines, staged rollouts and a rollback plan." },
  { tag: "04 · After launch", title: "Sustain", quote: "Watched from day one.", text: "Monitoring, quick fixes, and changes based on how people really use it." },
];

export const MILESTONES = [
  { when: "2018 – 2022", title: "BSc Computer Science", at: "Universitas Padjadjaran", text: "GPA 3.62 / 4.00." },
  { when: "2021", title: "Freelance web developer", text: "Took a university-wide competition fully online." },
  { when: "Feb – Jun 2022", title: "Lab assistant", at: "Universitas Padjadjaran", text: "Guided 50+ students through programming and final projects." },
  {
    when: "Oct 2022 – now",
    title: "Software Engineer, Level 4",
    at: "PT Solusi Kode Indonesia",
    text: "5+ client projects in banking, payments, education and enterprise. Led the team on a bank rewrite.",
  },
  { when: "Dec 2025 – Feb 2026", title: "Freelance full-stack engineer", text: "Travel order system for Indonesia's state-owned electricity company." },
];
