import { BUSINESS_NAME } from '../config'

const range = (count: number) => Array.from({ length: count }, (_, index) => index)
const sachets = ['#ffd54a', '#e4572e', '#3fa66b', '#ffffff']
const goods = ['#e4572e', '#ffd54a', '#3fa66b', '#6fb3f2']

/** Drawing of a small neighborhood sari-sari store. */
export function StoreDrawing() {
  return (
    <svg className="store-drawing" viewBox="0 0 260 150" aria-hidden="true">
      {/* Roof and wall */}
      <path d="M26 22 40 6h180l14 16z" fill="#7d93ad" />
      <path d="M62 6 52 22M88 6 82 22M114 6l-2 16M146 6l2 16M172 6l6 16M198 6l10 16" stroke="#667d98" strokeWidth="2" />
      <path d="M34 22h192v122H34z" fill="#8fc1f3" />
      <path d="M34 112h192v32H34z" fill="#2a6cd4" />

      {/* Counter window with shelves */}
      <path d="M48 46h128v58H48z" fill="#17305a" />
      {[72, 100].map((shelf, row) => (
        <g key={shelf}>
          {range(9).map((n) => (
            <rect
              key={n}
              x={54 + n * 13.5}
              y={shelf - (n % 3 === 0 ? 14 : 10)}
              width="9"
              height={n % 3 === 0 ? 14 : 10}
              rx="1.5"
              fill={goods[(n + row) % goods.length]}
            />
          ))}
          <path d={`M48 ${shelf}h128v3H48z`} fill="#c98f55" />
        </g>
      ))}
      {/* Strips of sachets hanging from the top */}
      {range(4).map((strip) =>
        range(3).map((n) => (
          <rect
            key={`${strip}-${n}`}
            x={60 + strip * 31}
            y={46 + n * 8}
            width="8"
            height="7"
            rx="1"
            fill={sachets[strip]}
          />
        )),
      )}
      <path d="M43 103h138v9H43z" fill="#dba568" />

      {/* Door */}
      <path d="M188 58h28v86h-28z" fill="#1a4c9c" />
      <path d="M193 64h18v26h-18z" fill="#cfe5fb" />
      <circle cx="193" cy="104" r="2" fill="#ffd54a" />

      {/* Awning */}
      {range(10).map((n) => (
        <path
          key={n}
          d={`M${30 + n * 20} 24h20v16a10 10 0 0 1-20 0z`}
          fill={n % 2 === 0 ? '#1d5fc4' : '#ffffff'}
        />
      ))}

      {/* Bench and plant */}
      <path d="M66 126h76v5H66zM72 131h5v13h-5zM131 131h5v13h-5z" fill="#c98f55" />
      <path d="M239 130c-9-4-10-13-8-19 6 3 9 9 8 19zm0 0c9-4 11-12 9-18-7 2-10 9-9 18z" fill="#3fa66b" />
      <path d="M231 129h17l-3 15h-11z" fill="#c9643a" />
      <path d="M10 144h240" stroke="#7d93ad" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function greeting(hour: number) {
  if (hour < 12) return 'Magandang umaga!'
  return hour < 18 ? 'Magandang hapon!' : 'Magandang gabi!'
}

export function StoreBanner() {
  return (
    <div className="store-banner">
      <div>
        <p className="store-greeting">{greeting(new Date().getHours())}</p>
        <p>Your family-run neighborhood store, at a glance.</p>
      </div>
      <StoreDrawing />
    </div>
  )
}

/** Awning and store name, shown on phones where the sidebar is not. */
export function StoreTop() {
  return (
    <div className="store-top">
      <p className="store-top-name">{BUSINESS_NAME}</p>
      <div className="awning" />
    </div>
  )
}
