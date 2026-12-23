import { useLayoutEffect } from 'react'
import { StoreTop } from './components/Storefront'
import { BUSINESS_NAME } from './config'
import { InventoryActions } from './inventory/actions'
import { pages, useRoute } from './pages'

export default function App() {
  const { page, params } = useRoute()
  const { Page } = page

  useLayoutEffect(() => {
    document.title = `${page.label} - ${BUSINESS_NAME}`
    window.scrollTo(0, 0)
  }, [page])

  return (
    <InventoryActions>
      <div className="app">
        <nav className="nav" aria-label="Main">
          <div className="awning" />
          <p className="brand">{BUSINESS_NAME}</p>
          {pages.map(({ id, label, Icon }) => (
            <a
              key={id}
              className="nav-link"
              href={`#/${id}`}
              aria-current={id === page.id ? 'page' : undefined}
            >
              <Icon />
              {label}
            </a>
          ))}
        </nav>
        <main className="content">
          <StoreTop />
          <Page params={params} />
        </main>
      </div>
    </InventoryActions>
  )
}
