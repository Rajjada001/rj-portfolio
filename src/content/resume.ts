// Single source of truth for every word on the site.
// Rule: nothing here may claim a fact, number, employer or technology that is not on the resume.
// Voice: original, first person, a point of view on how to build systems. Never resume bullets
// reworded. Facts (titles, dates, tech, figures) appear only as data; the prose is opinion, and no
// sentence invents an accomplishment.

export type Metric = {
  value: number;
  prefix?: string;
  suffix: string;
  label: string;
  source: string;
};

export type Role = {
  company: string;
  location: string;
  title: string;
  start: string;
  end: string;
  summary: string;
  highlights: string[];
  tech: string[];
};

export type ProjectId = "stormwatch" | "cdc" | "platewiz";

export type Project = {
  id: ProjectId;
  name: string;
  kind: string;
  tagline: string;
  summary: string;
  tech: string[];
  href?: string;
};

export type SkillGroup = { name: string; skills: string[] };

export type Contact = { email: string; linkedin: string; github: string };

export const profile = {
  name: "Nagaraju Jada",
  shortName: "Nagaraju",
  role: "Senior Software Engineer",
  location: "Tampa, FL",
  status: "Open to senior backend & full-stack roles",
  headline: "Hi, I'm Nagaraju. I build software that scales.",
  // how he works, in his own words: no employer, no resume figure
  intro:
    "I design backend systems for the bad day: the broker that stalls, the dependency that times out, the message that arrives twice. Get those right and the good days take care of themselves.",
  about:
    "Six years designing, shipping and supporting high-volume systems for banking, retail and education. I own services end to end, from API design to deployment, monitoring and root cause analysis, and I mentor the engineers around me.",
  // AVIF first, WebP fallback; the original PNG stays only as the social/schema image
  photo: { cut: "/images/nagaraju-cut", alt: "Portrait of Nagaraju Jada" },
};

export const contact: Contact = {
  email: "rajjada.m429@gmail.com",
  linkedin: "https://www.linkedin.com/in/nagaraju-jada-897819195/",
  github: "https://github.com/Rajjada001",
};

export const metrics: Metric[] = [
  { value: 5, suffix: "M+", label: "Transactions a day", source: "Citi · Kafka" },
  { value: 30, prefix: "−", suffix: "%", label: "Service downtime", source: "Home Depot · WebFlux" },
  { value: 20, prefix: "−", suffix: "%", label: "API response time", source: "Home Depot · Reactor" },
  { value: 10000, suffix: "+", label: "Students & teachers", source: "Vonic Edtech · React" },
];

export const roles: Role[] = [
  {
    company: "Citi",
    location: "Tampa, FL",
    title: "Back End Developer",
    start: "Apr 2025",
    end: "Present",
    summary:
      "Compliance data has no 'mostly right'. A record either lands intact or lands somewhere a person can find it, and every pipeline I design starts from that rule.",
    highlights: [
      "I treat retries as a budget, not a loop. When the budget runs out, the message goes where someone can see it, never into silence.",
      "When production breaks, I want to be the one explaining why, and the one making sure it can't break the same way twice.",
    ],
    tech: ["Java", "Spring Boot", "Kafka", "Oracle", "OpenShift"],
  },
  {
    company: "The Home Depot",
    location: "Remote",
    title: "Senior Software Developer",
    start: "May 2023",
    end: "Mar 2025",
    summary: "Retail traffic doesn't wait for a slow service. I built ours so one slow dependency could never drag the rest down with it.",
    highlights: [
      "Blocking calls are debt that comes due at peak traffic. I'd rather pay it in code review than in an outage.",
      "A pattern only works if the whole team uses it, so I spent as much time teaching non-blocking code as writing it.",
    ],
    tech: ["Java", "Spring WebFlux", "R2DBC", "React", "Jenkins"],
  },
  {
    company: "Vonic Edtech",
    location: "Bengaluru, India",
    title: "Web Developer",
    start: "May 2019",
    end: "Jul 2022",
    summary: "My first users were teachers and students, and they taught me the rule I still work by: if it's confusing, it's broken.",
    highlights: [
      "Students should write math the way they do on paper, so the editor bent to them, not the other way round.",
      "Teachers didn't want more data. They wanted to know who needed help, so that was the one question the dashboard answered.",
    ],
    tech: ["React", "JavaScript", "Python", "REST"],
  },
];

export const projects: Project[] = [
  {
    id: "platewiz",
    name: "PlateWiz",
    kind: "Live on Google Play",
    tagline: "AI nutrition tracker, in people's pockets",
    summary:
      "Logging food is a chore, so the app does the work: point the camera at a plate and get calories and macros back. It keeps working offline and keeps your photos private.",
    tech: ["Android", "Gemini API", "Health Connect"],
    href: "https://platewiz.app",
  },
  {
    id: "stormwatch",
    name: "StormWatch",
    kind: "Personal project",
    tagline: "Hurricane alerts for Florida, in real time",
    summary:
      "Weather alerts repeat themselves constantly. The hard part isn't streaming them, it's showing each one once, live on a map, without the storage path ever slowing the live one.",
    tech: ["Java 21", "WebFlux", "Kafka", "Redis", "React"],
  },
  {
    id: "cdc",
    name: "CDC Lakehouse",
    kind: "Personal project",
    tagline: "Change data capture you can replay safely",
    summary:
      "Replays are where data pipelines quietly lie. This one only commits its place in the stream after a file has landed, so running it twice gives you the same table, never a duplicate row.",
    tech: ["Java 21", "Kafka", "Debezium", "Parquet", "Trino"],
  },
];

export const skillGroups: SkillGroup[] = [
  { name: "Backend", skills: ["Java 8–21", "Spring Boot", "Spring WebFlux", "Project Reactor", "REST APIs"] },
  { name: "Streaming & data", skills: ["Kafka", "Debezium", "Redis", "Oracle", "PostgreSQL", "Trino"] },
  { name: "Security", skills: ["OAuth 2.0", "JWT", "RBAC", "Spring Security"] },
  { name: "Delivery", skills: ["Docker", "Kubernetes", "OpenShift", "Jenkins", "AWS"] },
  { name: "Testing", skills: ["JUnit", "Mockito", "Testcontainers"] },
  { name: "Front end", skills: ["React", "TypeScript", "Angular"] },
];

// Where each project stands, and where it can be seen. Edit here, not in the markup. Only links that
// exist are rendered. Never claim "live" for something that isn't.
export type ProjectLinks = { site?: string; repo?: string; demo?: string; writeup?: string };
export const projectStatus: Record<ProjectId, { status: string; links: ProjectLinks }> = {
  platewiz: { status: "Live on Google Play", links: { site: "https://platewiz.app" } },
  // TODO(Nagaraju): confirm the status; add `repo` only if you decide to show repo links
  // (the site's rule so far has been: no project repo links).
  stormwatch: { status: "In progress", links: {} },
  cdc: { status: "In progress", links: {} },
};

// Section copy: headings and the one line under each.
export const copy = {
  hero: {
    eyebrow: ["Senior Software Engineer", "Java and the systems around it"],
    headline: ["More than just", "making ", "it work."],
    primary: "Email me about a role",
    secondary: "See the projects",
    // the grid under the hero is the point: it takes the hit and settles back
    hint: { pointer: "Press on the grid, then let go.", touch: "Tap the grid.", why: "It takes the hit and settles back, the way a system should." },
  },
  experience: {
    heading: ["Six years", "in production."],
    lede: "Banks, a retailer, a classroom. The lesson was the same every time: writing the code is the easy part. Keeping it honest under real traffic is the job.",
  },
  work: {
    heading: ["Built on", "my own time."],
    lede: "Work hands you someone else's problems. These are mine: one live on Google Play, two built to prove a point about streaming. Each has a working demo; the data is simulated.",
    more: "More on GitHub",
  },
  skills: {
    heading: ["What I'd bet", "production on."],
    lede: "Grouped the way I think about a system: how it runs, how data moves through it, how it's secured, shipped and tested.",
  },
  contact: {
    heading: ["Hiring for a", "senior Java role?"],
    lede: "Tell me about the system and the team. I'm looking for backend and full-stack work where reliability is the point, not an afterthought.",
  },
};
