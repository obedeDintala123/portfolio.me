// Single source of truth for Obede Dintala's portfolio content.
// Verified facts sourced directly from https://obede-dev.vercel.app and https://github.com/obedeDintala123.
// No invented awards, client logos, or synthetic metrics.

export type ArchNodeTone = "blue" | "violet" | "green" | "yellow" | "coral"

export type ArchNode = {
  id: string
  label: string
  sub: string
  tone: ArchNodeTone
  x: number
  y: number
  w: number
  h: number
}

export type ArchEdge = {
  from: string
  to: string
  label?: string
}

export type Project = {
  slug: string
  title: string
  endpoint: string
  method: "GET" | "POST"
  status: string
  category: string
  year: string
  tone: ArchNodeTone
  plainSummary: string
  summary: string
  stack: string[]
  liveUrl: string
  repoUrl?: string
  image: {
    src: string
    alt: string
    darkBg?: boolean
  }
  gallery?: {
    src: string
    alt: string
    caption: string
    darkBg?: boolean
  }
  videoUrl?: string
  videoPoster?: string
  gridSpan: "wide" | "tall" | "normal"
  samplePayload: string
  diagram: {
    viewBox: string
    nodes: ArchNode[]
    edges: ArchEdge[]
  }
  body: {
    heading: string
    text: string
  }[]
  details: {
    label: string
    value: string
  }[]
}

export const site = {
  name: "Obede Dintala",
  shortName: "OD",
  role: "Software Engineer",
  location: "Angola",
  url: "https://obede-dev.vercel.app",
  email: "obededintala@gmail.com",
  title: "Obede Dintala | Software Engineer",
  description:
    "Software Engineer from Angola building modern web apps, online stores, and reliable APIs with TypeScript, React, Astro, NestJS, and PostgreSQL.",
  tagline: "Built for people. Powered by code.",
  heroNote: "Real products on screen, clean systems under the hood.",
  bio: [
    "I'm a Software Engineer from Angola who builds fast, easy-to-use websites, online stores, and web apps.",
    "On the surface, I work with React, Next.js, Astro, TypeScript, and Tailwind CSS to make interfaces feel clear on both phones and desktops.",
    "Under the hood, I build the servers and databases that keep apps reliable (NestJS, Node.js, PostgreSQL), backed by low-level problem solving in C."
  ],
  socials: [
    { label: "GitHub", href: "https://github.com/obedeDintala123", handle: "@obedeDintala123" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/obede-dintala", handle: "in/obede-dintala" },
    { label: "Instagram", href: "https://www.instagram.com/moreira_dintala", handle: "@moreira_dintala" },
    { label: "Email", href: "mailto:obededintala@gmail.com", handle: "obededintala@gmail.com" },
  ],
  nav: [
    { idx: "1", label: "Home", href: "/", route: "/" },
    { idx: "2", label: "Works", href: "/works/", route: "/works" },
    { idx: "3", label: "How it works", href: "/#system", route: "/#system" },
    { idx: "4", label: "About", href: "/about/", route: "/about" },
    { idx: "5", label: "Contact", href: "/#contact", route: "/#contact" },
  ],
}

export const featuredSlugs = ["stock-manager-api", "blog", "yummy"] as const

export type RepoCategory = "Web Apps" | "APIs" | "Systems (C)" | "Labs"

export type PublicRepo = {
  name: string
  category: RepoCategory
  language: string
  description: string
  repoUrl: string
  liveUrl?: string
  caseSlug?: string
  pushedAt: string
}

// All original public repositories fetched from https://api.github.com/users/obedeDintala123/repos
export const publicRepos: PublicRepo[] = [
  {
    name: "subscriptions-api",
    category: "APIs",
    language: "TypeScript",
    description: "Subscription lifecycle and billing backend API service.",
    repoUrl: "https://github.com/obedeDintala123/subscriptions-api",
    pushedAt: "2026-12",
  },
  {
    name: "stock-manager-api",
    category: "APIs",
    language: "TypeScript",
    description: "REST API for inventory management built with NestJS, TypeORM, and PostgreSQL with transactional stock movements.",
    repoUrl: "https://github.com/obedeDintala123/stock-manager-api",
    liveUrl: "https://stock-manager-api-weld.vercel.app/",
    caseSlug: "stock-manager-api",
    pushedAt: "2026-12",
  },
  {
    name: "portfolio.me",
    category: "Web Apps",
    language: "TypeScript",
    description: "Previous personal portfolio built with Astro, React, GSAP, and Matter.js.",
    repoUrl: "https://github.com/obedeDintala123/portfolio.me",
    liveUrl: "https://obede-dev.vercel.app",
    pushedAt: "2026-12",
  },
  {
    name: "network_labs",
    category: "Labs",
    language: "Networking",
    description: "Collection of computer networking labs built with Cisco Packet Tracer and network simulators.",
    repoUrl: "https://github.com/obedeDintala123/network_labs",
    pushedAt: "2026-11",
  },
  {
    name: "push_swap",
    category: "Systems (C)",
    language: "C",
    description: "Sorting integer stacks using constrained operations and optimized algorithmic moves.",
    repoUrl: "https://github.com/obedeDintala123/push_swap",
    pushedAt: "2026-11",
  },
  {
    name: "get_next_line",
    category: "Systems (C)",
    language: "C",
    description: "Buffered file descriptor reader returning one line per call with careful memory handling.",
    repoUrl: "https://github.com/obedeDintala123/get_next_line",
    pushedAt: "2026-10",
  },
  {
    name: "ft_printf",
    category: "Systems (C)",
    language: "C",
    description: "Custom replica of C's formatted printf function with variadic argument handling.",
    repoUrl: "https://github.com/obedeDintala123/ft_printf",
    pushedAt: "2026-10",
  },
  {
    name: "libft",
    category: "Systems (C)",
    language: "C",
    description: "Reimplementation of core C standard library (libc) utilities, strings, and linked lists.",
    repoUrl: "https://github.com/obedeDintala123/libft",
    pushedAt: "2026-10",
  },
  {
    name: "learning",
    category: "Web Apps",
    language: "TypeScript",
    description: "Interactive learning platform web application deployed on Vercel.",
    repoUrl: "https://github.com/obedeDintala123/learning",
    liveUrl: "https://learning-web-project.vercel.app",
    pushedAt: "2026-09",
  },
  {
    name: "clothing",
    category: "Web Apps",
    language: "TypeScript",
    description: "Fashion e-commerce monorepo combining a Next.js storefront with a dedicated NestJS API.",
    repoUrl: "https://github.com/obedeDintala123/clothing",
    liveUrl: "https://clothing-project-web.vercel.app",
    caseSlug: "clothing",
    pushedAt: "2026-09",
  },
  {
    name: "blog",
    category: "Web Apps",
    language: "TypeScript",
    description: "Editorial blog interface built for fast article reading and discovery.",
    repoUrl: "https://github.com/obedeDintala123/blog",
    liveUrl: "https://blog-obede.vercel.app",
    caseSlug: "blog",
    pushedAt: "2026-02",
  },
  {
    name: "blog-api",
    category: "APIs",
    language: "TypeScript",
    description: "Companion REST backend API powering article storage and delivery for the blog app.",
    repoUrl: "https://github.com/obedeDintala123/blog-api",
    pushedAt: "2026-02",
  },
  {
    name: "produTech",
    category: "Web Apps",
    language: "TypeScript",
    description: "Productivity workspace for creating custom boards, organizing notes, and managing daily tasks.",
    repoUrl: "https://github.com/obedeDintala123/produTech",
    liveUrl: "https://produ-tech-6v2s.vercel.app",
    caseSlug: "produtech",
    pushedAt: "2026-01",
  },
  {
    name: "tasking-front",
    category: "Web Apps",
    language: "TypeScript",
    description: "Frontend interface for managing tasks and workflows in the Tasking app.",
    repoUrl: "https://github.com/obedeDintala123/tasking-front",
    liveUrl: "https://tasking-front.vercel.app",
    pushedAt: "2025-12",
  },
  {
    name: "task-manager-api",
    category: "APIs",
    language: "TypeScript",
    description: "Tasking backend REST API with interactive Swagger documentation.",
    repoUrl: "https://github.com/obedeDintala123/task-manager-api",
    liveUrl: "https://task-manager-api-e2t1.onrender.com/api-docs/",
    pushedAt: "2025-12",
  },
  {
    name: "yummy-restaurant",
    category: "Web Apps",
    language: "TypeScript",
    description: "Restaurant web app for browsing dishes, exploring the story, and managing reservations.",
    repoUrl: "https://github.com/obedeDintala123/yummy-restaurant",
    liveUrl: "https://yummy-restaurant-five.vercel.app/",
    caseSlug: "yummy",
    pushedAt: "2025-07",
  },
  {
    name: "yummy-api",
    category: "APIs",
    language: "TypeScript",
    description: "Companion REST API serving menu items and reservation data for Yummy Restaurant.",
    repoUrl: "https://github.com/obedeDintala123/yummy-api",
    pushedAt: "2025-07",
  },
  {
    name: "AngoMart",
    category: "Web Apps",
    language: "TypeScript",
    description: "Online marketplace web storefront built with TypeScript.",
    repoUrl: "https://github.com/obedeDintala123/AngoMart",
    liveUrl: "https://ango-mart-one.vercel.app",
    pushedAt: "2024-09",
  },
  {
    name: "Weather-App",
    category: "Web Apps",
    language: "JavaScript",
    description: "Responsive weather forecast interface consuming live location weather data.",
    repoUrl: "https://github.com/obedeDintala123/Weather-App",
    liveUrl: "https://weather-app-pink-five-90.vercel.app",
    pushedAt: "2024-08",
  },
  {
    name: "Healthmap",
    category: "Web Apps",
    language: "HTML",
    description: "Interactive health map web application deployed on Vercel.",
    repoUrl: "https://github.com/obedeDintala123/Healthmap",
    liveUrl: "https://healthmap-two.vercel.app",
    pushedAt: "2024-07",
  },
]

export const projects: Project[] = [
  {
    slug: "clothing",
    title: "Clothing",
    endpoint: "/api/v1/catalog",
    method: "GET",
    status: "200 OK",
    category: "Online Store",
    year: "2026",
    tone: "blue",
    gridSpan: "wide",
    plainSummary: "A modern fashion store where shoppers browse men’s, women’s, and footwear collections with bold editorial styling.",
    summary:
      "Fashion e-commerce platform structured as a monorepo pairing a Next.js storefront with a dedicated NestJS backend API.",
    stack: ["Next.js", "NestJS", "TypeScript", "Tailwind CSS"],
    liveUrl: "https://clothing-project-web.vercel.app",
    repoUrl: "https://github.com/obedeDintala123/clothing",
    image: {
      src: "/projects/clothing.jpg",
      alt: "Clothing online store homepage displaying bold editorial fashion typography",
    },
    gallery: {
      src: "/projects/clothing-mockup.jpg",
      alt: "Clothing storefront shown inside a laptop frame",
      caption: "Responsive collection view captured from the recorded walkthrough.",
      darkBg: true,
    },
    videoUrl: "https://obede-dev.vercel.app/videos/project1.webm",
    videoPoster: "/projects/clothing-mockup.jpg",
    samplePayload: `{
  "repo": "monorepo",
  "apps": ["web (Next.js)", "api (NestJS)"],
  "domain": "fashion-ecommerce"
}`,
    diagram: {
      viewBox: "0 0 640 240",
      nodes: [
        { id: "user", label: "Shopper", sub: "Browser / Mobile", tone: "blue", x: 18, y: 80, w: 120, h: 72 },
        { id: "web", label: "Next.js Web", sub: "Storefront UI", tone: "blue", x: 182, y: 80, w: 132, h: 72 },
        { id: "api", label: "NestJS API", sub: "Monorepo App", tone: "violet", x: 358, y: 80, w: 130, h: 72 },
        { id: "store", label: "Data Layer", sub: "Catalog & Cart", tone: "green", x: 522, y: 80, w: 102, h: 72 },
      ],
      edges: [
        { from: "user", to: "web", label: "HTTPS" },
        { from: "web", to: "api", label: "JSON" },
        { from: "api", to: "store", label: "Query" },
      ],
    },
    details: [
      { label: "What it is", value: "Online fashion store" },
      { label: "Frontend", value: "Next.js storefront" },
      { label: "Backend", value: "NestJS REST API" },
      { label: "Year", value: "2026" },
    ],
    body: [
      {
        heading: "What it solves",
        text: "Fashion storefronts need fast browsing on the screen alongside reliable product, size, and shopping-bag logic behind it. Clothing brings both together in one clean experience.",
      },
      {
        heading: "How it was built",
        text: "Organized as a single TypeScript monorepo containing the Next.js storefront and the NestJS API side by side so updates to products or checkout contracts stay aligned.",
      },
      {
        heading: "Design & usability",
        text: "Editorial typography, straightforward category navigation (Men, Women, Footwear), and crisp product imagery keep attention on the clothes on desktop and mobile.",
      },
      {
        heading: "Outcome",
        text: "Live full-stack e-commerce build with a recorded walkthrough demo and public repository.",
      },
    ],
  },
  {
    slug: "yummy",
    title: "Yummy Restaurant",
    endpoint: "/app/restaurant",
    method: "GET",
    status: "200 OK",
    category: "Restaurant App",
    year: "2026",
    tone: "coral",
    gridSpan: "tall",
    plainSummary: "A restaurant website where guests explore dishes, view the story, and reserve tables easily from phone or desktop.",
    summary:
      "Restaurant web app bringing appetizing menus, table booking prompts, and order flows into one responsive workspace.",
    stack: ["TypeScript", "React", "Tailwind CSS", "Responsive UI"],
    liveUrl: "https://yummy-restaurant-five.vercel.app",
    image: {
      src: "/projects/yummy.jpg",
      alt: "Yummy Restaurant website displaying fresh dish photography, menu, and Book a table buttons",
    },
    gallery: {
      src: "/projects/yummy-mockup.jpg",
      alt: "Yummy Restaurant mobile layout shown on a smartphone screen",
      caption: "Mobile About and Story view designed for thumb scrolling.",
      darkBg: true,
    },
    videoUrl: "https://obede-dev.vercel.app/videos/project4.webm",
    videoPoster: "/projects/yummy-mockup.jpg",
    samplePayload: `{
  "module": "yummy-restaurant",
  "flows": ["menu", "orders", "service-view"],
  "viewport": "desktop + mobile"
}`,
    diagram: {
      viewBox: "0 0 680 240",
      nodes: [
        { id: "guest", label: "Staff / Guest", sub: "Touch & Desktop", tone: "blue", x: 16, y: 80, w: 130, h: 72 },
        { id: "menu", label: "Menu Layer", sub: "Catalog & Items", tone: "coral", x: 190, y: 38, w: 138, h: 68 },
        { id: "orders", label: "Order Flow", sub: "Active Tickets", tone: "yellow", x: 190, y: 134, w: 138, h: 68 },
        { id: "board", label: "Service View", sub: "Unified State", tone: "violet", x: 376, y: 80, w: 138, h: 72 },
        { id: "status", label: "Ready", sub: "Live Updates", tone: "green", x: 554, y: 80, w: 112, h: 72 },
      ],
      edges: [
        { from: "guest", to: "menu", label: "browse" },
        { from: "guest", to: "orders", label: "submit" },
        { from: "menu", to: "board" },
        { from: "orders", to: "board" },
        { from: "board", to: "status", label: "sync" },
      ],
    },
    details: [
      { label: "What it is", value: "Restaurant & booking site" },
      { label: "Experience", value: "Menu browsing & quick contact" },
      { label: "Deployment", value: "Vercel live site" },
      { label: "Year", value: "2026" },
    ],
    body: [
      {
        heading: "What it solves",
        text: "Hungry visitors on their phone want to see the food, check the menu, and book a table in seconds without digging through cluttered PDFs.",
      },
      {
        heading: "How it was built",
        text: "Designed around bold dish photography, prominent Menu and Book a table buttons, and clean responsive spacing from wide desktop screens down to mobile.",
      },
      {
        heading: "Design & usability",
        text: "Generous tap targets, floating quick-call access, and organized sections make navigation effortless for both guests and staff.",
      },
      {
        heading: "Outcome",
        text: "Deployed live on Vercel with a mobile-first video demo.",
      },
    ],
  },
  {
    slug: "produtech",
    title: "Produtech",
    endpoint: "/app/operations",
    method: "GET",
    status: "200 OK",
    category: "Productivity Workspace",
    year: "2026",
    tone: "yellow",
    gridSpan: "normal",
    plainSummary: "A workspace for organizing boards, notes, and daily tasks in one calm dashboard inspired by modern productivity apps.",
    summary:
      "Product and operations management web application designed to keep boards, notes, and workflows structured and clear.",
    stack: ["TypeScript", "React", "Tailwind CSS", "Vite"],
    liveUrl: "https://produ-tech-6v2s.vercel.app",
    image: {
      src: "/projects/produtech-board.jpg",
      alt: "Produtech board creation interface shown on a tablet with custom wallpaper picker",
      darkBg: true,
    },
    gallery: {
      src: "/projects/produtech.jpg",
      alt: "Produtech home dashboard showing quick actions for boards and notes",
      caption: "Clean starting dashboard with Boards and Notes shortcuts.",
    },
    videoUrl: "https://obede-dev.vercel.app/videos/project3.webm",
    videoPoster: "/projects/produtech-board.jpg",
    samplePayload: `{
  "module": "produtech",
  "scope": "boards-and-notes",
  "ui": "responsive dashboard"
}`,
    diagram: {
      viewBox: "0 0 680 240",
      nodes: [
        { id: "ops", label: "Operator", sub: "Daily Workflow", tone: "blue", x: 16, y: 80, w: 126, h: 72 },
        { id: "dash", label: "Produtech UI", sub: "Views & Forms", tone: "yellow", x: 186, y: 80, w: 138, h: 72 },
        { id: "state", label: "Client State", sub: "Typed Models", tone: "violet", x: 368, y: 80, w: 134, h: 72 },
        { id: "out", label: "Live Views", sub: "Status & Lists", tone: "green", x: 544, y: 80, w: 120, h: 72 },
      ],
      edges: [
        { from: "ops", to: "dash", label: "act" },
        { from: "dash", to: "state", label: "sync" },
        { from: "state", to: "out", label: "render" },
      ],
    },
    details: [
      { label: "What it is", value: "Boards & notes workspace" },
      { label: "Focus", value: "Fast creation & uncluttered views" },
      { label: "Deployment", value: "Vercel live app" },
      { label: "Year", value: "2026" },
    ],
    body: [
      {
        heading: "What it solves",
        text: "Keeping ideas, notes, and project boards separated across apps wastes time. Produtech pulls them into a single workspace with quick search and clear starting states.",
      },
      {
        heading: "How it was built",
        text: "Built with reusable React and TypeScript components so users can spin up custom boards (with background themes) and structured notes smoothly.",
      },
      {
        heading: "Design & usability",
        text: "Calm neutral surfaces, clear sidebar navigation, and friendly empty states guide first-time users directly to their first board or note.",
      },
      {
        heading: "Outcome",
        text: "Live productivity app with a full tablet walkthrough video.",
      },
    ],
  },
  {
    slug: "blog",
    title: "Blog & API",
    endpoint: "/api/v1/posts",
    method: "GET",
    status: "200 OK",
    category: "Editorial Platform",
    year: "2026",
    tone: "green",
    gridSpan: "normal",
    plainSummary: "A clean reading platform for publishing and discovering articles, backed by its own dedicated content API.",
    summary:
      "Publishing platform separating a modern TypeScript reading interface from a standalone blog-api backend service.",
    stack: ["TypeScript", "React", "REST API", "Tailwind CSS"],
    liveUrl: "https://blog-obede.vercel.app",
    repoUrl: "https://github.com/obedeDintala123/blog",
    image: {
      src: "/projects/blog.jpg",
      alt: "Blog article reading view displayed on a desktop monitor",
      darkBg: true,
    },
    videoUrl: "https://obede-dev.vercel.app/videos/project2.webm",
    videoPoster: "/projects/blog.jpg",
    samplePayload: `{
  "web": "blog-obede.vercel.app",
  "api": "blog-api (TypeScript)",
  "content": ["articles", "reading-flow"]
}`,
    diagram: {
      viewBox: "0 0 680 240",
      nodes: [
        { id: "reader", label: "Reader", sub: "Desktop / Phone", tone: "blue", x: 16, y: 80, w: 126, h: 72 },
        { id: "ui", label: "Blog Client", sub: "TypeScript Web", tone: "blue", x: 186, y: 80, w: 136, h: 72 },
        { id: "api", label: "blog-api", sub: "Content Service", tone: "violet", x: 368, y: 80, w: 134, h: 72 },
        { id: "db", label: "Posts Store", sub: "Articles & Meta", tone: "green", x: 544, y: 80, w: 120, h: 72 },
      ],
      edges: [
        { from: "reader", to: "ui", label: "GET" },
        { from: "ui", to: "api", label: "Fetch" },
        { from: "api", to: "db", label: "Rows" },
      ],
    },
    details: [
      { label: "What it is", value: "Article publishing site" },
      { label: "Frontend Repo", value: "obedeDintala123/blog" },
      { label: "Backend Repo", value: "obedeDintala123/blog-api" },
      { label: "Year", value: "2026" },
    ],
    body: [
      {
        heading: "What it solves",
        text: "Readers want distraction-free articles that load smoothly, while writers benefit from separating article storage from the reading layout.",
      },
      {
        heading: "How it was built",
        text: "Split into two TypeScript repositories: the reading web app and a companion blog-api service that delivers structured posts and metadata.",
      },
      {
        heading: "Design & usability",
        text: "Clear typographic hierarchy, comfortable reading width, and quick discovery tabs (Home, Explore, Trending) make browsing simple.",
      },
      {
        heading: "Outcome",
        text: "Live editorial platform showcasing decoupled web + API delivery.",
      },
    ],
  },
  {
    slug: "stock-manager-api",
    title: "Stock Manager API",
    endpoint: "/api/v1/inventory",
    method: "POST",
    status: "201 OK",
    category: "Inventory System & API",
    year: "2026",
    tone: "violet",
    gridSpan: "wide",
    plainSummary: "An inventory engine that tracks products, warehouses, and stock movements safely so counts never fall out of sync.",
    summary:
      "REST API for inventory management built with NestJS, TypeORM, and PostgreSQL, handling products, warehouses, stock levels, and transactional movements.",
    stack: ["NestJS", "TypeScript", "TypeORM", "PostgreSQL"],
    liveUrl: "https://stock-manager-api-weld.vercel.app/",
    repoUrl: "https://github.com/obedeDintala123/stock-manager-api",
    image: {
      src: "/projects/stock-manager-api.jpg",
      alt: "Stock Manager API landing page illustrating live warehouse transfers between Armazém A and Armazém B",
      darkBg: true,
    },
    samplePayload: `{
  "service": "stock-manager-api",
  "tx": "COMMIT",
  "resources": ["products", "warehouses", "movements"],
  "database": "PostgreSQL + TypeORM"
}`,
    diagram: {
      viewBox: "0 0 640 240",
      nodes: [
        { id: "client", label: "REST Client", sub: "HTTP / JSON", tone: "blue", x: 18, y: 80, w: 120, h: 72 },
        { id: "ctrl", label: "NestJS API", sub: "Validation & DTO", tone: "violet", x: 178, y: 80, w: 132, h: 72 },
        { id: "tx", label: "StockService", sub: "DB Transaction", tone: "yellow", x: 350, y: 34, w: 130, h: 68 },
        { id: "wh", label: "Warehouses", sub: "Balance Rules", tone: "violet", x: 350, y: 132, w: 130, h: 68 },
        { id: "db", label: "PostgreSQL", sub: "TypeORM Entities", tone: "green", x: 512, y: 80, w: 112, h: 72 },
      ],
      edges: [
        { from: "client", to: "ctrl", label: "POST" },
        { from: "ctrl", to: "tx", label: "move" },
        { from: "ctrl", to: "wh", label: "read" },
        { from: "tx", to: "db", label: "ACID" },
        { from: "wh", to: "db", label: "SQL" },
      ],
    },
    details: [
      { label: "What it is", value: "Warehouse & stock API" },
      { label: "Safety", value: "Atomic database transactions" },
      { label: "Database", value: "PostgreSQL via TypeORM" },
      { label: "Year", value: "2026" },
    ],
    body: [
      {
        heading: "What it solves",
        text: "When two people update stock at the same moment, simple spreadsheets lose track of real inventory. This service treats every entry and transfer as an all-or-nothing record.",
      },
      {
        heading: "How it was built",
        text: "The API separates products, warehouses, stock balances, and movement history in NestJS modules backed by PostgreSQL transactions through TypeORM.",
      },
      {
        heading: "Engineering highlights",
        text: "Strict request validation prevents bad data from entering the warehouse ledger, and every balance change leaves an auditable movement trail.",
      },
      {
        heading: "Outcome",
        text: "Live reference API with an interactive overview page and full source code on GitHub.",
      },
    ],
  },
]

export type SystemChapter = {
  id: string
  step: string
  endpoint: string
  title: string
  description: string
  activeNodes: string[]
  activeEdges: string[]
  latency: string
  status: string
  payload: string
}

export const systemChapters: SystemChapter[] = [
  {
    id: "client",
    step: "01",
    endpoint: "GET /ui/render",
    title: "What you see & touch",
    description:
      "Fast, readable screens built with React, Next.js, Astro, TypeScript, and Tailwind CSS so every button, image, and menu feels clear on phones and desktops.",
    activeNodes: ["client", "ui"],
    activeEdges: ["e-client-ui"],
    latency: "18 ms",
    status: "200 OK",
    payload: `{
  "layer": "frontend",
  "stack": ["React", "Next.js", "Astro", "TypeScript"],
  "styling": "Tailwind CSS + Design Tokens",
  "priority": "accessible & responsive"
}`,
  },
  {
    id: "api",
    step: "02",
    endpoint: "POST /api/v1/services",
    title: "The rules behind the scenes",
    description:
      "Clean REST APIs built with NestJS, Node.js, and Express check every request, handle business rules safely, and return predictable responses.",
    activeNodes: ["ui", "gateway", "api"],
    activeEdges: ["e-ui-gateway", "e-gateway-api"],
    latency: "34 ms",
    status: "201 CREATED",
    payload: `{
  "layer": "backend",
  "stack": ["NestJS", "Node.js", "Express"],
  "contracts": "REST / JSON + DTO validation",
  "example": "stock-manager-api"
}`,
  },
  {
    id: "data",
    step: "03",
    endpoint: "QUERY /db/transaction",
    title: "Safe data storage",
    description:
      "PostgreSQL and MySQL (with TypeORM and Prisma) keep products, orders, and inventory counts consistent even when multiple updates happen at once.",
    activeNodes: ["api", "db"],
    activeEdges: ["e-api-db"],
    latency: "11 ms",
    status: "TX COMMIT",
    payload: `{
  "layer": "persistence",
  "databases": ["PostgreSQL", "MySQL"],
  "orms": ["TypeORM", "Prisma"],
  "integrity": "ACID transactions"
}`,
  },
  {
    id: "systems",
    step: "04",
    endpoint: "EXEC /core/c-foundations",
    title: "Strong fundamentals",
    description:
      "Below web frameworks sits hands-on problem solving in C and Linux: custom libraries (libft), formatted printing (ft_printf), file reading (get_next_line), and sorting (push_swap).",
    activeNodes: ["core", "api"],
    activeEdges: ["e-core-api"],
    latency: "0.4 ms",
    status: "EXIT 0",
    payload: `{
  "layer": "systems",
  "language": "C + Linux",
  "repos": ["libft", "ft_printf", "get_next_line", "push_swap"],
  "focus": "memory, algorithms, networking labs"
}`,
  },
]

export const stackGroups = [
  {
    title: "Frontend",
    tone: "blue" as ArchNodeTone,
    items: ["HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Next.js", "Astro", "Tailwind CSS", "Vite"],
  },
  {
    title: "Backend & API",
    tone: "violet" as ArchNodeTone,
    items: ["Node.js", "Express", "NestJS", "REST API Design", "Postman"],
  },
  {
    title: "Data & ORM",
    tone: "green" as ArchNodeTone,
    items: ["PostgreSQL", "MySQL", "TypeORM", "Prisma"],
  },
  {
    title: "Systems & Tooling",
    tone: "yellow" as ArchNodeTone,
    items: ["C", "Linux", "Git", "VS Code", "Figma", "Networking Labs"],
  },
]

export const stackMarquee = [
  "TypeScript",
  "React",
  "Next.js",
  "Astro",
  "NestJS",
  "Node.js",
  "PostgreSQL",
  "TypeORM",
  "Prisma",
  "MySQL",
  "Tailwind CSS",
  "Express",
  "C",
  "Linux",
  "Git",
  "Postman",
]

export const cFoundations = [
  {
    name: "libft",
    lang: "C",
    summary: "Custom implementation of core C standard library utilities, strings, linked lists, and memory routines.",
    href: "https://github.com/obedeDintala123/libft",
  },
  {
    name: "ft_printf",
    lang: "C",
    summary: "Replica of C's formatted output function handling variadic arguments and conversion specifiers.",
    href: "https://github.com/obedeDintala123/ft_printf",
  },
  {
    name: "get_next_line",
    lang: "C",
    summary: "Buffered file descriptor reader returning one line at a time with careful heap lifecycle management.",
    href: "https://github.com/obedeDintala123/get_next_line",
  },
  {
    name: "push_swap",
    lang: "C",
    summary: "Sorting algorithm challenge ordering integer stacks using constrained stack operations.",
    href: "https://github.com/obedeDintala123/push_swap",
  },
]
