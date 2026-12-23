import type { ReactNode } from 'react'

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export const DashboardIcon = () => (
  <Icon>
    <path d="M5 20v-9M12 20V4M19 20v-6" />
  </Icon>
)

export const BoxIcon = () => (
  <Icon>
    <path d="m12 3 8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9" />
  </Icon>
)

export const SalesIcon = () => (
  <Icon>
    <path d="m3 17 6-6 4 4 8-8M15 7h6v6" />
  </Icon>
)

export const HistoryIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="8.500" />
    <path d="M12 7v5l3 2" />
  </Icon>
)

export const PlusIcon = () => (
  <Icon>
    <path d="M12 5v14M5 12h14" />
  </Icon>
)

export const SearchIcon = () => (
  <Icon>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4-4" />
  </Icon>
)

export const CloseIcon = () => (
  <Icon>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icon>
)

export const CheckIcon = () => (
  <Icon>
    <path d="m5 12 5 5 9-10" />
  </Icon>
)

export const SummaryIcon = () => (
  <Icon>
    <path d="M6 3h12v18H6zM9.500 8h5M9.500 12h5M9.500 16h3" />
  </Icon>
)

export const OutIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="8" />
    <path d="m6.500 6.500 11 11" />
  </Icon>
)
