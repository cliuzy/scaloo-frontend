export const QUERY_KEYS = {
  auth: {
    me: () => ['auth', 'me'] as const,
  },
  dashboard: {
    summary: () => ['dashboard', 'summary'] as const,
  },
  campaigns: {
    all: () => ['campaigns'] as const,
    list: () => ['campaigns', 'list'] as const,
    detail: (id: string) => ['campaigns', id] as const,
  },
  cycles: {
    all: () => ['cycles'] as const,
    list: () => ['cycles', 'list'] as const,
    detail: (id: string) => ['cycles', id] as const,
  },
  brands: {
    all: () => ['brands'] as const,
    list: () => ['brands', 'list'] as const,
    detail: (id: string) => ['brands', id] as const,
  },
  humans: {
    all: () => ['humans'] as const,
    detail: (id: string) => ['humans', id] as const,
  },
  notifications: {
    all: () => ['notifications'] as const,
  },
} as const
