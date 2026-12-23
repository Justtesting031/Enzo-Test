import { useSyncExternalStore, type ComponentType } from 'react'
import { BoxIcon, DashboardIcon, HistoryIcon, SalesIcon } from './components/Icons'
import Dashboard from './pages/Dashboard'
import History from './pages/History'
import Inventory from './pages/Inventory'
import Sales from './pages/Sales'

export interface PageProps {
  /** Options after the page name in the URL, e.g. #/inventory?status=low */
  params: URLSearchParams
}

interface PageEntry {
  id: string
  label: string
  Icon: ComponentType
  Page: ComponentType<PageProps>
}

/** Add an entry here to add a page to the app and its navigation. */
export const pages: PageEntry[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: DashboardIcon, Page: Dashboard },
  { id: 'inventory', label: 'Inventory', Icon: BoxIcon, Page: Inventory },
  { id: 'sales', label: 'Sales & loss', Icon: SalesIcon, Page: Sales },
  { id: 'history', label: 'Stock history', Icon: HistoryIcon, Page: History },
]

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** The page lives in the URL hash, so refresh, bookmarks and the back button work. */
export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const [path, query] = hash.split('?')
  const page = pages.find(({ id }) => path === `#/${id}`) ?? pages[0]
  return { page, params: new URLSearchParams(query) }
}
