import { useState } from "react";

export type SortDir = "asc" | "desc";

/** Sort and page state for one table. Changing the sort goes back to the first page. */
export function useTable<K extends string>(initialKey: K, initialDir: SortDir, pageSize: number) {
  const [sortKey, setSortKey] = useState(initialKey);
  const [sortDir, setSortDir] = useState(initialDir);
  const [page, setPage] = useState(0);

  function sortBy(key: K, firstDir: SortDir) {
    setSortDir(key === sortKey ? (sortDir === "asc" ? "desc" : "asc") : firstDir);
    setSortKey(key);
    setPage(0);
  }

  function paginate<T>(rows: T[]) {
    const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
    const current = Math.min(page, pageCount - 1);
    return { rows: rows.slice(current * pageSize, (current + 1) * pageSize), page: current, pageCount };
  }

  return { sortKey, sortDir, sortBy, setPage, paginate };
}
