import type { ReactNode } from "react";
import Icon from "./Icon";
import type { SortDir, useTable } from "../lib/useTable";

export function SortHeader<K extends string>({
  table,
  column,
  firstDir = "asc",
  align = "left",
  className = "",
  children,
}: {
  table: Pick<ReturnType<typeof useTable<K>>, "sortKey" | "sortDir" | "sortBy">;
  column: K;
  firstDir?: SortDir;
  align?: "left" | "right";
  className?: string;
  children: ReactNode;
}) {
  const active = table.sortKey === column;
  return (
    <th
      scope="col"
      aria-sort={active ? (table.sortDir === "asc" ? "ascending" : "descending") : undefined}
      className={`px-1.5 py-1 first:pl-0 md:px-3 last:pr-0 md:first:pl-0 md:last:pr-0 ${className}`}
    >
      <button
        type="button"
        onClick={() => table.sortBy(column, firstDir)}
        className={`flex min-h-11 w-full items-center gap-1 text-sm font-semibold hover:text-ink ${
          align === "right" ? "flex-row-reverse text-right" : "text-left"
        } ${active ? "text-ink" : "text-muted"}`}
      >
        {children}
        <Icon
          name={active && table.sortDir === "asc" ? "up" : "down"}
          className={`h-4 w-4 ${active ? "" : "invisible"}`}
        />
      </button>
    </th>
  );
}

export function Pager({
  page,
  pageCount,
  onChange,
  children,
}: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
      <p className="text-sm text-muted">{children}</p>
      {pageCount > 1 && (
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="button-line w-11 px-0"
            aria-label="Previous page"
            disabled={page === 0}
            onClick={() => onChange(page - 1)}
          >
            <Icon name="left" />
          </button>
          <span className="text-sm font-semibold">
            Page {page + 1} of {pageCount}
          </span>
          <button
            type="button"
            className="button-line w-11 px-0"
            aria-label="Next page"
            disabled={page >= pageCount - 1}
            onClick={() => onChange(page + 1)}
          >
            <Icon name="right" />
          </button>
        </div>
      )}
    </div>
  );
}
