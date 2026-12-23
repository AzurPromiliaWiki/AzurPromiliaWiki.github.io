import type { ReactNode } from 'react'

interface DataTableProps {
  embedded?: boolean
  children: ReactNode
}

export function DataTable({ embedded = false, children }: DataTableProps) {
  return (
    <div className={`table-wrap${embedded ? ' embedded' : ''}`}>
      <table className="md-table">{children}</table>
    </div>
  )
}
