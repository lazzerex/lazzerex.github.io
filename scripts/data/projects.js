/**
 * Verified project catalog synced from https://github.com/lazzerex.
 * Every repository, URL, language, and technical highlight comes from real source repos.
 */

export const FLAGSHIP_PROJECTS = [
  {
    slug: 'aegis',
    index: '01',
    spanClass: 'flagship-card--span-full',
    category: 'Systems & Networking',
    year: '2026',
    title: 'Aegis',
    tagline: 'L4 network proxy with a Go 1.25 control plane and Rust data plane.',
    summary:
      'Splits configuration management and packet forwarding across two runtimes: Go coordinates routing policies and health checks over gRPC, while a Rust/Tokio data plane handles TCP/UDP forwarding, circuit breaking, and rate limiting.',
    stack: ['Go 1.25', 'Rust', 'Tokio', 'gRPC', 'Prometheus', 'Docker'],
    liveUrl: null,
    repoUrl: 'https://github.com/lazzerex/aegis',
    architecture: {
      overview:
        'Aegis separates control-plane ergonomics from data-plane throughput. Dynamic upstream updates, load-balancing strategies, and health policies are orchestrated in Go and pushed to the Rust forwarding plane over gRPC.',
      highlights: [
        'TCP and UDP L4 packet forwarding built on asynchronous Rust and Tokio.',
        'Multiple load-balancing strategies paired with per-node circuit breaking and rate limiting.',
        'Prometheus metrics endpoint exposing forwarding health, latency, and connection state.',
        'Containerized multi-service workflow with CI checks on GitHub Actions.'
      ]
    }
  },
  {
    slug: 'wordrush',
    index: '02',
    spanClass: 'flagship-card--span-7',
    category: 'Full-Stack Web',
    year: '2026',
    title: 'WordRush & Dashboard API',
    tagline: 'Real-time typing duels paired with a Bun + Hono analytics microservice.',
    summary:
      'Interactive multiplayer typing test platform built on Next.js 16 and React 19 with Supabase and Upstash Redis leaderboards, backed by a standalone Bun/Hono microservice handling JWT access tiers, multi-layer caching, and player analytics.',
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind 4', 'Supabase', 'Upstash Redis', 'Bun', 'Hono'],
    liveUrl: 'https://wordrush-io.vercel.app/',
    repoUrl: 'https://github.com/lazzerex/WordRush',
    secondaryRepoUrl: 'https://github.com/lazzerex/WordRush-dashboard',
    secondaryRepoLabel: 'Dashboard API',
    architecture: {
      overview:
        'WordRush separates the interactive player experience from operational analytics by pairing a Next.js 16 frontend with a dedicated Bun + Hono dashboard API deployed on Railway.',
      highlights: [
        'Real-time multiplayer duels, live WPM/accuracy tracking, and gamified progression.',
        'Fast Redis-backed leaderboard queries with multi-layer caching in WordRush-dashboard.',
        'Multi-tier JWT authentication separating public, authenticated, and admin routes.',
        'PostgreSQL persistence via Supabase for match history and analytics trends.'
      ]
    }
  },
  {
    slug: 'tracelet',
    index: '03',
    spanClass: 'flagship-card--span-5',
    category: 'Linux Observability',
    year: '2026',
    title: 'Tracelet',
    tagline: 'Linux kernel and process observability built in Rust + eBPF.',
    summary:
      'Watches process execution, file opens, TCP connections, and syscall latency directly from kernel space via C eBPF programs and libbpf, streaming events to a Rust CLI or live terminal dashboard.',
    stack: ['Rust', 'eBPF (C)', 'libbpf', 'clap', 'Linux'],
    liveUrl: null,
    repoUrl: 'https://github.com/lazzerex/tracelet',
    architecture: {
      overview:
        'Tracelet attaches lightweight eBPF probes in C to Linux tracepoints and kernel hooks, sending structured telemetry into userspace through ring buffers consumed by a Rust CLI and live TUI.',
      highlights: [
        'Low-overhead observation of process execution, file opens, TCP connections, and latency.',
        'Dual interface supporting scriptable CLI output alongside an interactive live TUI view.',
        'Direct libbpf integration without heavy runtime dependencies.'
      ]
    }
  },
  {
    slug: 'shizu',
    index: '04',
    spanClass: 'flagship-card--span-6',
    category: 'Developer Tooling',
    year: '2026',
    title: 'Shizu',
    tagline: 'Single-binary Rust terminal editor with Tree-sitter highlighting.',
    summary:
      'Modeless terminal text editor that edits like nano and highlights like Helix. Ships as one Rust binary built on ratatui, crossterm, and Tree-sitter with zero plugin setup, a three-key configuration, and 277 automated tests.',
    stack: ['Rust', 'ratatui', 'crossterm', 'Tree-sitter'],
    liveUrl: null,
    repoUrl: 'https://github.com/lazzerex/shizu',
    architecture: {
      overview:
        'Shizu focuses on zero-friction terminal editing: immediate modeless input paired with structural Tree-sitter syntax highlighting and a strictly minimal configuration surface.',
      highlights: [
        'Single compiled Rust binary with no external plugin ecosystem required.',
        'Incremental Tree-sitter syntax highlighting rendered through ratatui and crossterm.',
        'Verified on Linux with a 277-test suite covering buffer operations and editing edge cases.'
      ]
    }
  },
  {
    slug: 'yoga-nls',
    index: '05',
    spanClass: 'flagship-card--span-6',
    category: 'Full-Stack Web',
    year: '2026',
    title: 'Yoga-NLS',
    tagline: 'Full-stack studio management platform built with Laravel 13 and Vue 3.',
    summary:
      'End-to-end management system for yoga studio scheduling, classes, and member operations. Combines Laravel 13 and PHP 8.4 on the backend with a responsive Vue 3, Inertia.js, Tailwind CSS v4, and Vite 8 frontend.',
    stack: ['Laravel 13', 'PHP 8.4', 'Vue 3', 'Inertia.js', 'Tailwind v4', 'Vite 8', 'MySQL'],
    liveUrl: 'https://yoga-nls.onrender.com',
    repoUrl: 'https://github.com/lazzerex/yoga-management-system',
    architecture: {
      overview:
        'Yoga-NLS uses Inertia.js to keep routing, validation, and authorization centralized in Laravel 13 while delivering SPA-grade interactivity in Vue 3.',
      highlights: [
        'Server-driven routing and relational MySQL data modeling in Laravel 13 / PHP 8.4.',
        'Componentized Vue 3 interface styled with Tailwind CSS v4 and bundled via Vite 8.',
        'Live deployment hosted on Render for studio operations workflows.'
      ]
    }
  },
  {
    slug: 'rustrial-os',
    index: '06',
    spanClass: 'flagship-card--span-full flagship-card--reverse',
    category: 'Operating Systems',
    year: '2026',
    title: 'Rustrial OS',
    tagline: 'Bare-metal x86-64 operating system kernel written in Rust.',
    summary:
      'Boots directly on QEMU and real x86-64 hardware. Implements cooperative async multitasking, an in-memory filesystem (RAMfs), VGA graphics output, hardware detection, a custom shell, and its own RustrialScript interpreter.',
    stack: ['Rust', 'x86-64', 'Bare Metal', 'QEMU', 'VGA', 'HaxeUI'],
    liveUrl: 'https://rustrial.vercel.app',
    repoUrl: 'https://github.com/lazzerex/rustrial-os',
    architecture: {
      overview:
        'Rustrial OS explores operating system fundamentals from the bootloader up, implementing memory management, interrupt handling, async task execution, and interactive tooling without an underlying OS.',
      highlights: [
        'Custom x86-64 kernel with interrupt descriptor tables, heap allocation, and async task scheduling.',
        'Built-in RAMfs, hardware detection routines, and VGA graphics mode rendering.',
        'Interactive kernel shell plus RustrialScript for on-system scripting.',
        'Accompanied by a dedicated landing page built with Astro at rustrial.vercel.app.'
      ]
    }
  }
];

export const LAB_PROJECTS = [
  {
    slug: 'pebble-db',
    index: '01',
    category: 'Storage Engine',
    title: 'PebbleDB',
    summary:
      'Zero-dependency persistent key-value database in Rust 2024 implementing an LSM-tree with WAL, memtable, leveled SSTables, Bloom filters, and concurrent RwLock access.',
    stack: ['Rust 2024', 'LSM-Tree', 'WAL', 'Bloom Filters'],
    repoUrl: 'https://github.com/lazzerex/pebble-db',
    liveUrl: null,
    architecture: {
      overview:
        'Built with zero third-party crates to explore storage-engine internals end to end: write-ahead logging, in-memory table flushing, leveled compaction, and probabilistic read acceleration.',
      highlights: [
        'Append-only Write-Ahead Log (WAL) ensuring durability across restarts.',
        'In-memory MemTable flushed into immutable leveled SSTables on disk.',
        'Bloom filters to skip unnecessary disk reads alongside concurrent RwLock access.'
      ]
    }
  },
  {
    slug: 'harness-agent',
    index: '02',
    category: 'AI & Developer Tools',
    title: 'lazzerex-harness-agent',
    summary:
      'Lightweight coding agent harness in Go 1.27 with Gemini, strict workspace confinement, and explicit human approval before every write, edit, or shell command.',
    stack: ['Go 1.27', 'Gemini API', 'CLI', 'CI'],
    repoUrl: 'https://github.com/lazzerex/lazzerex-harness-agent',
    liveUrl: null,
    architecture: {
      overview:
        'Written directly in Go without heavy agent frameworks so every tool boundary, diff preview, and permission check stays transparent and auditable.',
      highlights: [
        'Workspace path confinement prevents out-of-tree reads or writes.',
        'Interactive human-in-the-loop diff approval for file edits and command execution.',
        'Direct Gemini API orchestration in compact, testable Go packages.'
      ]
    }
  },
  {
    slug: 'waypoint',
    index: '03',
    category: 'Rust Web Platform',
    title: 'Waypoint',
    summary:
      'Shared inbox and helpdesk for small teams in Rust 2024 (Topcoat + Toasty). Converts web forms and emails into threaded tickets with staff triage UI, JSON API, and signed webhooks.',
    stack: ['Rust 2024', 'Topcoat', 'Toasty', 'Webhooks'],
    repoUrl: 'https://github.com/lazzerex/waypoint',
    liveUrl: null,
    architecture: {
      overview:
        'Server-rendered support platform built on Tokio ecosystem crates to combine fast HTML delivery with structured API integrations.',
      highlights: [
        'Full ticket lifecycle: owner assignment, status tracking, and threaded reply history.',
        'Fast server-rendered staff triage interface backed by Toasty ORM.',
        'JSON API and cryptographically signed webhooks for external automation.'
      ]
    }
  },
  {
    slug: 'ridgeline',
    index: '04',
    category: 'Rust Web Platform',
    title: 'Ridgeline',
    summary:
      'Hacker News-style link and discussion board built on Tokio Topcoat with Markdown rendering, Ammonia sanitization, and a companion Rust search microservice.',
    stack: ['Rust 2024', 'Topcoat', 'Tokio', 'Serde'],
    repoUrl: 'https://github.com/lazzerex/ridgeline',
    liveUrl: 'https://ridgeline-news.onrender.com/',
    architecture: {
      overview:
        'Demonstrates full-stack server-rendered Rust web engineering paired with an independent search companion service.',
      highlights: [
        'Asynchronous server-rendered views powered by Tokio and Topcoat.',
        'Safe Markdown content pipeline combining pulldown-cmark and Ammonia HTML sanitization.',
        'Decoupled search indexing handled by ridgeline-search-service.'
      ]
    }
  },
  {
    slug: 'parcel',
    index: '05',
    category: 'Distributed Cloud',
    title: 'Parcel',
    summary:
      'Event-driven AWS file processing architecture running completely locally via Floci: Python orchestrates workflows, Go processes files, Terraform provisions infrastructure.',
    stack: ['Go 1.27', 'Python 3.12', 'Terraform', 'Docker', 'Floci'],
    repoUrl: 'https://github.com/lazzerex/parcel',
    liveUrl: null,
    architecture: {
      overview:
        'Reproduces production event-driven cloud pipelines locally without requiring a cloud account or incurring AWS spend.',
      highlights: [
        'Infrastructure-as-code provisioning in Terraform targeting local Floci AWS emulation.',
        'Polyglot pipeline separating Python orchestration from concurrent Go file workers.',
        'Containerized Docker setup for reproducible local execution.'
      ]
    }
  },
  {
    slug: 'forge',
    index: '06',
    category: 'Compilers & Codegen',
    title: 'Forge',
    summary:
      'Language-agnostic schema language and recursive-descent parser in Ruby 3 that generates typed message definitions for Haxe, TypeScript, Go, and Rust from one source.',
    stack: ['Ruby 3', 'Lexer', 'Recursive-Descent', 'Minitest'],
    repoUrl: 'https://github.com/lazzerex/forge',
    liveUrl: null,
    architecture: {
      overview:
        'Hand-written lexer, recursive-descent parser, and multi-target emitters that keep shared message contracts synchronized across four languages.',
      highlights: [
        'Custom schema DSL compiled cleanly to Rust, Go, TypeScript, and Haxe.',
        'Hand-built lexer and recursive-descent parser verified with Minitest.'
      ]
    }
  },
  {
    slug: 'hxsemver',
    index: '07',
    category: 'Cross-Platform Library',
    title: 'hxsemver',
    summary:
      'Spec-compliant SemVer 2.0.0 and npm range library in pure Haxe with zero regular expressions, arbitrary-precision numeric identifiers, and compile-time null safety across 10 targets.',
    stack: ['Haxe 4.3', 'SemVer 2.0', 'npm / PyPI', 'Zero Regex'],
    repoUrl: 'https://github.com/lazzerex/hxsemver',
    liveUrl: null,
    architecture: {
      overview:
        'Single null-safe Haxe implementation compiling cleanly across 10 targets and shipping native packages for Haxelib, npm (ESM, CommonJS, TypeScript), and PyPI.',
      highlights: [
        'Zero-regex parser with arbitrary-precision numeric identifier handling.',
        'Strict compile-time null safety verified across multi-target package builds.'
      ]
    }
  }
];

export const ARCHIVE_PROJECTS = [
  {
    title: 'Konbi',
    year: '2026',
    category: 'Full-Stack & SaaS',
    description: 'Minimal file and notes sharing application built with Go, React, and Neon PostgreSQL.',
    stack: ['Go', 'React', 'PostgreSQL'],
    liveUrl: 'https://konbi.vercel.app',
    repoUrl: 'https://github.com/lazzerex/konbi'
  },
  {
    title: 'Invocta',
    year: '2026',
    category: 'Full-Stack & SaaS',
    description: 'Multi-tenant SaaS invoicing platform built with Laravel 12, Vue 3, Inertia.js 2, and MySQL 8.',
    stack: ['Laravel 12', 'Vue 3', 'Inertia.js', 'MySQL'],
    liveUrl: null,
    repoUrl: 'https://github.com/lazzerex/invocta'
  },
  {
    title: 'MODAKey',
    year: '2026',
    category: 'Full-Stack & SaaS',
    description: 'Mechanical keyboard e-commerce platform with NestJS API, Next.js storefront, Prisma, Redis, Stripe, and Docker.',
    stack: ['NestJS', 'Next.js', 'Prisma', 'Redis', 'Stripe'],
    liveUrl: null,
    repoUrl: 'https://github.com/lazzerex/moda-key'
  },
  {
    title: 'GitRPG',
    year: '2026',
    category: 'Full-Stack & SaaS',
    description: 'Transforms GitHub commit and repository activity into RPG character stats using Go, Chi, PostgreSQL, Redis, and HTMX.',
    stack: ['Go', 'Chi', 'PostgreSQL', 'Redis', 'HTMX'],
    liveUrl: 'https://gitrpg.onrender.com',
    repoUrl: 'https://github.com/lazzerex/gitrpg'
  },
  {
    title: 'LeetArena',
    year: '2026',
    category: 'Full-Stack & SaaS',
    description: 'LeetCode trading card game built with SvelteKit, Hono, TypeScript, and GraphQL sync.',
    stack: ['SvelteKit', 'Hono', 'GraphQL', 'TypeScript'],
    liveUrl: 'https://leetarena-io.vercel.app',
    repoUrl: 'https://github.com/lazzerex/leetarena'
  },
  {
    title: 'Lazzerex Blog',
    year: '2026',
    category: 'Full-Stack & SaaS',
    description: 'Personal engineering and culture blog powered by Astro, TypeScript, Notion CMS, Shiki, and Go API services.',
    stack: ['Astro', 'TypeScript', 'Notion API', 'Go'],
    liveUrl: 'https://lazzerex-blog.vercel.app',
    repoUrl: 'https://github.com/lazzerex/lazzerex-blog'
  },
  {
    title: 'XPFetch',
    year: '2026',
    category: 'Systems & CLI',
    description: 'Sub-50KB C89/C90 system information CLI engineered specifically for Windows XP and legacy NT systems.',
    stack: ['C89/C90', 'Win32 API', 'CLI'],
    liveUrl: null,
    repoUrl: 'https://github.com/lazzerex/xpfetch'
  },
  {
    title: 'PixelForge',
    year: '2026',
    category: 'Systems & CLI',
    description: 'High-throughput batch image converter combining a Rust CLI processing engine with a C# WinForms desktop UI.',
    stack: ['Rust', 'C#', 'WinForms', 'CLI'],
    liveUrl: null,
    repoUrl: 'https://github.com/lazzerex/pixel-forge'
  },
  {
    title: 'Android Homelab',
    year: '2026',
    category: 'Systems & CLI',
    description: 'Repurposing an old OPPO A37f smartphone into a self-hosted Go homelab server.',
    stack: ['Go', 'Linux', 'Self-Hosting'],
    liveUrl: null,
    repoUrl: 'https://github.com/lazzerex/android-homelab'
  },
  {
    title: 'LapInsight',
    year: '2025',
    category: 'Full-Stack & SaaS',
    description: 'Laptop specification comparison web application with multi-criteria filtering and price tracking.',
    stack: ['Next.js', 'Firebase', 'REST API'],
    liveUrl: 'https://lap-insight-sigma.vercel.app/',
    repoUrl: null
  },
  {
    title: 'Unimerch',
    year: '2025',
    category: 'Full-Stack & SaaS',
    description: 'Campus e-commerce storefront for UEH students built with raw Node.js (no Express), PostgreSQL, and Supabase.',
    stack: ['Node.js', 'PostgreSQL', 'Supabase'],
    liveUrl: null,
    repoUrl: 'https://github.com/leedontbeshy/Unimerch'
  },
  {
    title: 'TaskFlow & Mobile Companion',
    year: '2025',
    category: 'Full-Stack & SaaS',
    description: 'Collaborative workspace task manager in Laravel paired with an offline-capable Flutter mobile client.',
    stack: ['Laravel', 'MySQL', 'Flutter', 'Dart'],
    liveUrl: null,
    repoUrl: 'https://github.com/lazzerex/task-flow'
  },
  {
    title: 'Ferris Language',
    year: '2025',
    category: 'Systems & CLI',
    description: 'Educational programming language interpreter implemented from scratch in Rust.',
    stack: ['Rust', 'Interpreter'],
    liveUrl: null,
    repoUrl: 'https://github.com/lazzerex/ferris-lang'
  },
  {
    title: 'File Organizer (forg)',
    year: '2025',
    category: 'Systems & CLI',
    description: 'Fast Rust command-line utility for sorting directories by file type, date, or custom rule sets.',
    stack: ['Rust', 'CLI'],
    liveUrl: null,
    repoUrl: 'https://github.com/lazzerex/forg-file-organizer'
  },
  {
    title: 'Math Visualizer',
    year: '2026',
    category: 'Libraries & Tools',
    description: 'Mandelbrot Set and Fourier Transform visualization combining Python computation with interactive JavaScript.',
    stack: ['Python', 'JavaScript', 'NumPy', 'Matplotlib'],
    liveUrl: null,
    repoUrl: 'https://github.com/lazzerex/math-visualizer'
  },
  {
    title: 'Customer Feedback Plugin',
    year: '2025',
    category: 'Libraries & Tools',
    description: 'WordPress plugin in PHP for collecting, moderating, and displaying customer feedback.',
    stack: ['PHP', 'WordPress'],
    liveUrl: null,
    repoUrl: 'https://github.com/lazzerex/customer-feedback-plugin'
  },
  {
    title: 'Modern Typst Resume',
    year: '2025',
    category: 'Libraries & Tools',
    description: 'Typeset resume template written in Typst for clean, reproducible PDF builds.',
    stack: ['Typst'],
    liveUrl: null,
    repoUrl: 'https://github.com/lazzerex/modern-typst-resume'
  }
];

export const CAPABILITY_DOMAINS = [
  {
    index: '01',
    title: 'Systems, Networking & Storage',
    tools: ['Rust', 'Go', 'C', 'eBPF / libbpf', 'x86-64', 'gRPC', 'Tokio', 'LSM-Trees', 'Tree-sitter'],
    proof: 'Shipped in Aegis, Tracelet, PebbleDB, Rustrial OS, Shizu, XPFetch'
  },
  {
    index: '02',
    title: 'Full-Stack & Frontend',
    tools: ['TypeScript', 'Next.js 16', 'React 19', 'Vue 3', 'Inertia.js', 'SvelteKit', 'Astro', 'Tailwind CSS', 'HTMX'],
    proof: 'Shipped in WordRush, Yoga-NLS, Konbi, Invocta, LeetArena, Lazzerex Blog'
  },
  {
    index: '03',
    title: 'Backend, Data & Infrastructure',
    tools: ['Node.js', 'Bun + Hono', 'NestJS', 'Laravel 13', 'PostgreSQL', 'MySQL', 'Redis', 'Supabase', 'Terraform', 'Docker', 'Prometheus'],
    proof: 'Shipped in WordRush-dashboard, Yoga-NLS, MODAKey, Parcel, GitRPG'
  },
  {
    index: '04',
    title: 'Tooling, Languages & Mobile',
    tools: ['Ruby', 'Haxe', 'Python', 'C# / .NET', 'Flutter / Dart', 'Typst'],
    proof: 'Shipped in Forge, hxsemver, PixelForge, TaskFlow Mobile, Math Visualizer'
  }
];
