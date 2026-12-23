import { Children, type ReactNode } from "react";

/**
 * Dashboard table that fits its panel: a normal table when there's room, and one labelled card per row when
 * the panel is narrow (phones). The switch is a container query in globals.css (.rtable), so it follows the
 * panel's width, not the screen's. Roles are explicit because `display: block` drops native table semantics.
 */
export function DataTable({ head, children }: { head: ReactNode[]; children: ReactNode }) {
  return (
    <div className="rtable-wrap">
      <table role="table" className="rtable w-full text-sm">
        <thead role="rowgroup" className="bg-background/60 text-left text-xs text-muted">
          <tr role="row">
            {head.map((h, i) => (
              <th key={i} role="columnheader" scope="col" className="px-4 py-2 font-medium">{h || <span className="sr-only">Actions</span>}</th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  );
}

export function Row({ children }: { children: ReactNode }) {
  return <tr role="row">{children}</tr>;
}

/** `label` repeats the column name beside the value in the card layout; leave it out for the title cell and actions. */
export function Cell({ label, className, children }: { label?: string; className?: string; children?: ReactNode }) {
  const empty = Children.toArray(children).length === 0;
  return (
    <td role="cell" data-label={label} data-empty={empty || undefined} className={`px-4 py-3 ${className ?? ""}`}>
      <div className="min-w-0">{children}</div>
    </td>
  );
}
