/**
 * Real system architecture topologies for all 6 Flagship and 7 Systems Lab repositories.
 * Every node reflects actual components and protocols from `github.com/lazzerex`.
 */

export const PROJECT_TOPOLOGIES = {
  aegis: [
    {
      id: 'control',
      label: 'Go 1.25 Control',
      sub: 'Routing & Health',
      detail: 'Manages dynamic upstream pools, load-balancing strategies, and active health checks in Go 1.25.'
    },
    {
      id: 'grpc',
      label: 'gRPC Sync',
      sub: 'Policy Stream',
      detail: 'Pushes versioned routing tables and circuit-breaker thresholds cleanly across runtime boundaries.'
    },
    {
      id: 'data',
      label: 'Rust / Tokio Plane',
      sub: 'TCP & UDP L4',
      detail: 'Forwards raw Layer 4 connections asynchronously with per-node circuit breaking and rate limiting.'
    },
    {
      id: 'metrics',
      label: 'Prometheus',
      sub: 'Telemetry',
      detail: 'Exposes live connection counts, upstream latency, and drop rates for operational monitoring.'
    }
  ],
  wordrush: [
    {
      id: 'web',
      label: 'Next.js 16 + React 19',
      sub: 'Typing Client',
      detail: 'Renders low-latency multiplayer typing duels, live WPM/accuracy telemetry, and progression UI.'
    },
    {
      id: 'redis',
      label: 'Upstash Redis',
      sub: 'Hot Leaderboards',
      detail: 'Serves sub-millisecond global rankings and multi-layer cached match summaries.'
    },
    {
      id: 'api',
      label: 'Bun + Hono API',
      sub: 'Analytics Service',
      detail: 'Standalone Railway microservice enforcing multi-tier JWT auth across public, user, and admin endpoints.'
    },
    {
      id: 'db',
      label: 'Supabase Postgres',
      sub: 'Match Persistence',
      detail: 'Stores durable user profiles, historical match records, and long-term performance trends.'
    }
  ],
  tracelet: [
    {
      id: 'ebpf',
      label: 'C eBPF Probes',
      sub: 'Kernel Hooks',
      detail: 'Attaches directly to Linux tracepoints for process exec, file opens, TCP connects, and syscall latency.'
    },
    {
      id: 'ringbuf',
      label: 'BPF Ring Buffer',
      sub: 'Zero-Copy Stream',
      detail: 'Streams structured telemetry events from kernel space into userspace with minimal overhead.'
    },
    {
      id: 'libbpf',
      label: 'Rust + libbpf',
      sub: 'Event Decoder',
      detail: 'Loads compiled BPF objects, filters events via clap flags, and aggregates live latency counters.'
    },
    {
      id: 'ui',
      label: 'CLI & Live TUI',
      sub: 'Terminal Output',
      detail: 'Delivers either scriptable stdout logs or an interactive real-time terminal observability dashboard.'
    }
  ],
  shizu: [
    {
      id: 'input',
      label: 'Crossterm Input',
      sub: 'Modeless Keys',
      detail: 'Captures raw terminal events with immediate nano-style editing and zero modal switching friction.'
    },
    {
      id: 'buffer',
      label: 'Text Buffer',
      sub: '277 Unit Tests',
      detail: 'Handles edits, undo history, selections, and file I/O verified by a 277-test Linux suite.'
    },
    {
      id: 'treesitter',
      label: 'Tree-sitter',
      sub: 'Incremental AST',
      detail: 'Parses syntax trees incrementally on each keystroke for accurate structural highlighting.'
    },
    {
      id: 'render',
      label: 'Ratatui Renderer',
      sub: 'Single Binary',
      detail: 'Draws the editor viewport cleanly inside one self-contained Rust binary with three-key configuration.'
    }
  ],
  'yoga-nls': [
    {
      id: 'vue',
      label: 'Vue 3 + Vite 8',
      sub: 'Tailwind v4 UI',
      detail: 'Responsive studio booking, class schedule, and member management interface bundled via Vite 8.'
    },
    {
      id: 'inertia',
      label: 'Inertia.js Bridge',
      sub: 'Server-Driven SPA',
      detail: 'Keeps navigation fast and stateful without duplicating REST API boilerplate or client routing.'
    },
    {
      id: 'laravel',
      label: 'Laravel 13 / PHP 8.4',
      sub: 'Domain Logic',
      detail: 'Centralizes authentication, schedule validation, class capacity rules, and studio workflows.'
    },
    {
      id: 'mysql',
      label: 'MySQL Store',
      sub: 'Relational Data',
      detail: 'Persists member enrollments, instructor timetables, and studio operational records.'
    }
  ],
  'rustrial-os': [
    {
      id: 'boot',
      label: 'x86-64 Bootloader',
      sub: 'Bare Metal',
      detail: 'Initializes protected/long mode, memory paging, and interrupt descriptor tables on QEMU or real hardware.'
    },
    {
      id: 'sched',
      label: 'Async Executor',
      sub: 'Kernel Tasks',
      detail: 'Runs cooperative Rust async tasks and hardware interrupt handlers without an underlying host OS.'
    },
    {
      id: 'ramfs',
      label: 'RAMfs & Hardware',
      sub: 'In-Memory FS',
      detail: 'Provides an in-memory file hierarchy alongside hardware detection routines and heap allocation.'
    },
    {
      id: 'shell',
      label: 'VGA + RustrialScript',
      sub: 'Interactive Shell',
      detail: 'Renders VGA graphics output and executes interactive commands via the custom RustrialScript interpreter.'
    }
  ],
  'pebble-db': [
    {
      id: 'wal',
      label: 'Append-Only WAL',
      sub: 'Crash Durability',
      detail: 'Logs every mutation sequentially to disk first so state recovers cleanly after unexpected restarts.'
    },
    {
      id: 'memtable',
      label: 'RwLock MemTable',
      sub: 'Sorted Memory',
      detail: 'Serves fast concurrent reads and sorted writes in memory before flushing immutable tables to disk.'
    },
    {
      id: 'bloom',
      label: 'Bloom Filters',
      sub: 'Read Pruning',
      detail: 'Probabilistically skips SSTables that cannot contain a queried key, eliminating wasted disk I/O.'
    },
    {
      id: 'sst',
      label: 'Leveled SSTables',
      sub: 'Zero External Crates',
      detail: 'Immutable sorted disk runs compacted across levels in pure Rust 2024 with zero third-party dependencies.'
    }
  ],
  'harness-agent': [
    {
      id: 'gemini',
      label: 'Gemini API',
      sub: 'Go 1.27 Client',
      detail: 'Streams model reasoning and structured tool calls directly through lean, auditable Go packages.'
    },
    {
      id: 'confine',
      label: 'Path Confinement',
      sub: 'Workspace Guard',
      detail: 'Resolves and restricts every file read or write strictly inside the authorized project root.'
    },
    {
      id: 'approve',
      label: 'Human Diff Gate',
      sub: 'Explicit Consent',
      detail: 'Displays exact proposed edits or shell commands and blocks execution until the operator approves.'
    },
    {
      id: 'exec',
      label: 'Tool Sandbox',
      sub: 'Auditable Ops',
      detail: 'Applies approved edits or commands and feeds deterministic tool results back into the agent loop.'
    }
  ],
  waypoint: [
    {
      id: 'ingest',
      label: 'Forms & Email',
      sub: 'Ticket Ingest',
      detail: 'Normalizes incoming web form submissions and customer emails into threaded support conversations.'
    },
    {
      id: 'topcoat',
      label: 'Topcoat SSR',
      sub: 'Staff Triage UI',
      detail: 'Server-renders fast Rust 2024 inbox views for owner assignment, status transitions, and team replies.'
    },
    {
      id: 'toasty',
      label: 'Toasty ORM',
      sub: 'Structured Data',
      detail: 'Persists ticket state, thread messages, and staff assignments using Tokio ecosystem crates.'
    },
    {
      id: 'webhooks',
      label: 'JSON + Webhooks',
      sub: 'Signed Events',
      detail: 'Exposes a structured JSON API and cryptographically signed outbound webhooks for automation.'
    }
  ],
  ridgeline: [
    {
      id: 'ssr',
      label: 'Topcoat SSR',
      sub: 'Tokio Runtime',
      detail: 'Delivers fast server-rendered link feeds and nested discussion threads written in Rust 2024.'
    },
    {
      id: 'sanitize',
      label: 'Markdown + Ammonia',
      sub: 'Safe HTML',
      detail: 'Parses user posts via pulldown-cmark and strips unsafe markup with Ammonia before rendering.'
    },
    {
      id: 'search',
      label: 'Search Companion',
      sub: 'Rust Microservice',
      detail: 'Offloads full-text indexing and ranked thread queries to the decoupled ridgeline-search-service.'
    }
  ],
  parcel: [
    {
      id: 'python',
      label: 'Python 3.12',
      sub: 'Workflow Orchestrator',
      detail: 'Coordinates upload triggers, queue handoffs, and pipeline status tracking across stages.'
    },
    {
      id: 'go',
      label: 'Go 1.27 Workers',
      sub: 'File Processing',
      detail: 'Processes queued file artifacts concurrently with strong throughput and predictable memory usage.'
    },
    {
      id: 'terraform',
      label: 'Terraform IaC',
      sub: 'Declarative Infra',
      detail: 'Provisions buckets, queues, and event wiring reproducibly from infrastructure-as-code definitions.'
    },
    {
      id: 'floci',
      label: 'Local Floci + Docker',
      sub: 'Zero Cloud Spend',
      detail: 'Emulates the entire AWS event-driven architecture locally inside reproducible Docker containers.'
    }
  ],
  forge: [
    {
      id: 'lexer',
      label: 'Ruby 3 Lexer',
      sub: 'Token Stream',
      detail: 'Scans the custom schema DSL into typed tokens with source locations for clear diagnostics.'
    },
    {
      id: 'parser',
      label: 'Recursive Descent',
      sub: 'Schema AST',
      detail: 'Hand-written parser validating message definitions, nested types, and field constraints.'
    },
    {
      id: 'emit',
      label: '4 Target Emitters',
      sub: 'Rust · Go · TS · Haxe',
      detail: 'Generates idiomatic, synchronized typed contracts across four languages verified by Minitest.'
    }
  ],
  hxsemver: [
    {
      id: 'parser',
      label: 'Zero-Regex Parser',
      sub: 'SemVer 2.0.0',
      detail: 'Parses version strings and npm ranges deterministically without regex engine edge cases.'
    },
    {
      id: 'bigint',
      label: 'Arbitrary Precision',
      sub: 'Numeric IDs',
      detail: 'Compares arbitrarily large numeric identifiers accurately without 32-bit or 64-bit integer overflow.'
    },
    {
      id: 'targets',
      label: '10 Haxe Targets',
      sub: 'Haxelib · npm · PyPI',
      detail: 'Compiles with strict null safety from one Haxe 4.3 codebase to native Haxelib, npm/TS, and PyPI packages.'
    }
  ]
};
