// Hand-written content for the site. GitHub numbers come from lib/github.ts.

export const profile = {
  name: "Mandar Joshi",
  badge: "Open source · Software engineer",
  email: "mandarjoshi1045@gmail.com",
  github: "https://github.com/mandar1045",
  githubUser: "mandar1045",
  linkedin: "https://www.linkedin.com/in/mandar-joshi-0b951b28a/",
  x: "https://x.com/Mandarjoshi1045",
  resume: "/mandar-joshi-resume.pdf",
  timezone: "India · UTC+5:30",
};

export const library = {
  name: "Stampede",
  package: "stampede",
  tagline: "Load testing for Phoenix that speaks Phoenix: Channels, LiveView, HTTP and WebSockets.",
  description:
    "Stampede knows the Channels protocol and how a LiveView session starts, so a scenario is just what a user does. Every virtual user is a BEAM process, and when one machine isn't enough, more join over Erlang distribution.",
  github: "https://github.com/mandar1045/stampede",
  hex: "https://hex.pm/packages/stampede",
  docs: "https://stampede.hexdocs.pm",
  tags: ["Elixir", "Phoenix", "LiveView", "WebSockets", "BEAM"],
  results: [
    { target: "Stock Phoenix with Channels", machine: "16 cores, 128 GB", held: "2M", unit: "concurrent users tested" },
    { target: "Stock Phoenix with Channels", machine: "4 cores, 32 GB", held: "600K", unit: "concurrent users tested" },
    {
      target: "Real Phoenix product, 100 users per channel",
      machine: "4 cores, 32 GB",
      held: "80.9M",
      unit: "messages delivered to 50K users in 10 min",
    },
  ],
  features: [
    { flag: "--find-limit", what: "adds users until your thresholds break and reports the most that held" },
    { flag: "mix stampede.record", what: "turns clicking through your app into a load test, sign-in included" },
    { flag: "--probe", what: "shows what the server was doing during the run, with no changes to your app" },
    { flag: null, what: "Thresholds fail your CI build when a run regresses" },
  ],
};

export const infusion = {
  name: "Infusion",
  package: "infusion",
  tagline: "Official-quality Elixir SDKs, generated from any OpenAPI spec.",
  description:
    "API companies generate their SDKs with Stainless, Fern or Speakeasy, and none of those support Elixir. Infusion turns a spec into a complete Mix project: a struct for every schema, a function for every endpoint, and a small shared runtime, infusion_runtime, that handles HTTP, retries, streaming and pagination for every SDK it generates.",
  github: "https://github.com/mandar1045/infusion",
  hex: "https://hex.pm/packages/infusion",
  runtime: "https://hex.pm/packages/infusion_runtime",
  docs: "https://hexdocs.pm/infusion",
  tags: ["Elixir", "OpenAPI", "Code generation", "Req", "SSE"],
  results: [
    {
      target: "OpenAI, Stripe, GitHub, Twilio and Cloudflare specs",
      machine: "every SDK compiles with zero warnings",
      held: "6,256",
      unit: "API operations generated",
    },
    {
      target: "Cloudflare's 28 MB spec, 3,778 operations",
      machine: "10,253 modules written and formatted",
      held: "13 s",
      unit: "to generate the whole SDK",
    },
    {
      target: "six pagination styles, worked out from each spec",
      machine: "verified live against the GitHub API",
      held: "888",
      unit: "list endpoints paginated automatically",
    },
  ],
  features: [
    { flag: "mix infusion.gen", what: "writes a complete SDK project from a spec file or URL" },
    { flag: "_stream", what: "functions return Server-Sent Events as a lazy Elixir Stream" },
    { flag: "_all", what: "functions read every page of a list, fetching pages only as you go" },
    { flag: null, what: "Retries like the official SDKs, and one typed error struct for every API" },
  ],
};

// SDKs generated with Infusion and published as their own packages.
export const builtWithInfusion = {
  twilio: {
    name: "twilio",
    api: "Twilio",
    logo: "/images/orgs/twilio.png",
    tagline: "Twilio's REST API for Elixir",
    description:
      "Send messages, make calls, buy phone numbers and read recordings and usage from Elixir. Every operation in Twilio's core API has a function with docs and typespecs, and every response decodes into a struct. It also covers what the API doesn't: checking that webhooks really come from Twilio, and access tokens for Twilio's client SDKs.",
    github: "https://github.com/mandar1045/twilio",
    hex: "https://hex.pm/packages/twilio",
    docs: "https://hexdocs.pm/twilio",
    spec: "https://github.com/twilio/twilio-oai",
    facts: [
      { value: "197", label: "operations from Twilio's core API (2010-04-01)" },
      { value: "1", label: "command to regenerate when Twilio changes its spec" },
    ],
    features: ["Typed structs", "Retries", "Lazy pagination", "Webhook validation", "Access tokens"],
  },
};

export const experience = [
  {
    role: "Engineering Intern",
    company: "Amplien SAS · Paris, France (Remote)",
    date: "Dec 2026 – present",
    stack: ["Elixir", "Phoenix", "LiveView", "PostgreSQL"],
    points: [
      "Developing features for a live production web platform in Elixir, Phoenix and LiveView, shipped through pull requests and code review.",
      "Investigating and resolving customer-reported issues on the live product.",
      "Helping run and monitor the product's cloud infrastructure, deployments and backups.",
    ],
  },
  {
    role: "Software Developer Intern",
    company: "Robotics data startup",
    date: "Aug 2026 – present",
    stack: ["Next.js", "React Native", "Supabase", "Cloudflare"],
    points: [
      "Building web and mobile apps used by 40+ field operators to manage egocentric video datasets for robotics and embodied AI.",
      "Built a video ingestion and processing pipeline handling 150+ hours of footage a week, cutting dataset turnaround from 2 days to under 6 hours.",
      "Built QA tooling that flags blurry frames and missing metadata before delivery, cutting manual review time by 35%.",
    ],
  },
  {
    role: "Software Engineer Intern",
    company: "B2B SaaS startup",
    date: "Dec 2025 – Jun 2026",
    stack: ["Node.js", "Express", "Queues", "AI workflows"],
    points: [
      "Built 20+ REST APIs for an enterprise operations platform serving 50K+ requests a day.",
      "Shipped a workflow automation engine with AI-assisted actions, adopted by 3 client teams.",
      "Moved report generation to a queue-driven design, cutting p95 API latency from 4.2s to 650ms.",
    ],
  },
];

export const projects: {
  name: string;
  what: string;
  stack: string[];
  url: string;
  source?: string;
  points: string[];
}[] = [
  {
    name: "Resync",
    what: "UPI Autopay recovery platform",
    stack: ["Go", "gRPC", "Kafka", "Redis", "PostgreSQL"],
    url: "https://resync.biz",
    points: [
      "Nine Go microservices behind gRPC, with a dunning engine that classifies UPI failure codes and schedules retries based on the failure reason.",
      "Kafka with partition-keyed ordering, Redis distributed locks and idempotency keys prevent double charges, verified with 500 concurrent duplicate retry events.",
    ],
  },
  {
    name: "Continum",
    what: "AI workflow automation",
    stack: ["TypeScript", "Kubernetes", "GitHub Actions"],
    url: "https://continum.online",
    source: "https://github.com/mandar1045/Continum",
    points: [
      "No-code AI workflows that draft context-aware Gmail replies and schedule meetings, processing 1,000+ emails across pilot users.",
      "Runs as microservices on Kubernetes, with 120+ tests in CI on every push.",
    ],
  },
];

export const skills: [string, string[]][] = [
  ["Languages", ["Go", "Elixir", "TypeScript", "C", "PHP", "SQL", "Bash"]],
  ["Frameworks", ["Phoenix", "Node.js", "Express", "Next.js", "React", "React Native", "gRPC"]],
  ["Infrastructure", ["PostgreSQL", "Redis", "Kafka", "Docker", "Kubernetes", "Nginx", "Caddy", "GitHub Actions"]],
];

export const education = {
  school: "Vellore Institute of Technology",
  degree: "B.Tech in Information Technology",
  date: "2024 – 2028",
  location: "Vellore, India",
  coursework:
    "Data structures and algorithms, operating systems, database systems, computer networks, cloud computing",
};
