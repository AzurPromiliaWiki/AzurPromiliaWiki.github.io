import { NavLink } from 'react-router-dom'

export interface SubPageNavChipItem {
  key: string
  to: string
  label: string
  count: number
}

interface SubPageNavChipsProps {
  ariaLabel: string
  items: SubPageNavChipItem[]
}

export function SubPageNavChips({ ariaLabel, items }: SubPageNavChipsProps) {
  if (items.length === 0) return null

  return (
    <nav className="nav-chip-group" aria-label={ariaLabel}>
      {items.map((item) => (
        <NavLink
          key={item.key}
          to={item.to}
          className={({ isActive }) => (isActive ? 'nav-chip active' : 'nav-chip')}
        >
          <span>{item.label}</span>
          <span className="nav-chip-count num">{item.count}</span>
        </NavLink>
      ))}
    </nav>
  )
}
