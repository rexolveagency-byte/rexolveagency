export const SERVICES = [
  {
    slug: "custom-software",
    title: "Custom Software Development",
    line: "Software designed around the way your business actually operates.",
    short: "Platforms and applications shaped around your exact requirements — not the other way around.",
    body: "Off-the-shelf tools force businesses to adapt to them. We develop custom platforms and applications from your specific requirements, so the software fits how your team really works.",
    examples: ["Management platforms", "Internal business tools", "Custom web applications", "Operational software"],
  },
  {
    slug: "saas",
    title: "SaaS Development",
    line: "Digital products built to solve problems at scale.",
    short: "From product planning to a working platform, built to serve many users at once.",
    body: "We help plan, design and develop software-as-a-service products: defining what the product should do, structuring the platform and building it to serve many users reliably.",
    examples: ["Subscription-based platforms", "Web-based software products", "Multi-user digital platforms", "Custom SaaS applications"],
  },
  {
    slug: "automation",
    title: "Business Automation",
    line: "Reduce repetitive work. Improve how things get done.",
    short: "Hand repetitive, manual tasks to software so your people can focus on what matters.",
    body: "Many hours disappear into copying data, chasing updates and repeating the same steps. We design software and automated workflows that take care of that work consistently.",
    examples: ["Automated data entry and transfers", "Workflow approvals and notifications", "Scheduled reports", "Process streamlining"],
  },
  {
    slug: "digital-systems",
    title: "Digital Systems Development",
    line: "Connect the systems that keep your business moving.",
    short: "Dashboards, operational platforms and connected infrastructure in one coherent system.",
    body: "When information lives in separate tools, nobody sees the full picture. We develop connected business systems, dashboards and operational platforms that bring it together.",
    examples: ["Connected business systems", "Operational dashboards", "Operational platforms", "Digital infrastructure"],
  },
] as const;

export const PROCESS = [
  { n: "01", name: "Listen", line: "We start by listening.", body: "Understand the business, its challenges, its goals and what is not working." },
  { n: "02", name: "Discover", line: "We identify what needs to change.", body: "Analyse the problem, requirements and possible approaches." },
  { n: "03", name: "Design", line: "We plan the right solution.", body: "Define the system structure, user experience and functionality." },
  { n: "04", name: "Build", line: "We turn the solution into reality.", body: "Develop and implement the agreed software or digital system." },
  { n: "05", name: "Improve", line: "We keep looking for better ways.", body: "Evaluate, refine and improve the solution as requirements evolve." },
] as const;

export const SOLUTIONS = [
  {
    key: "inventory",
    title: "Inventory Challenges",
    problem: "Businesses struggle with stock visibility, tracking and organisation.",
    solution: "A tailored inventory management system.",
  },
  {
    key: "orders",
    title: "Order Management Challenges",
    problem: "Orders become difficult to track across different channels and processes.",
    solution: "A centralised order management platform.",
  },
  {
    key: "staff",
    title: "Employee Management Challenges",
    problem: "Managing staff information, tasks and workflows can become disorganised.",
    solution: "A custom employee and workflow management system.",
  },
  {
    key: "booking",
    title: "Booking and Scheduling Challenges",
    problem: "Manual bookings and scheduling can create confusion.",
    solution: "A booking and scheduling platform.",
  },
  {
    key: "overview",
    title: "Disconnected Operations",
    problem: "Different parts of a business operate using disconnected tools.",
    solution: "A connected digital business management system.",
  },
] as const;
