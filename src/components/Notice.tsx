import type { ReactNode } from "react";

/** A message that stands in for content: loading, empty, or failed. */
export default function Notice({
  title,
  children,
  action,
  role,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  role?: "status" | "alert";
}) {
  return (
    <div role={role} className="rounded-md bg-empty px-6 py-8">
      <p className="text-lg font-bold">{title}</p>
      {children && <p className="mt-1 max-w-[65ch] leading-relaxed text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Loading({ what }: { what: string }) {
  return <Notice role="status" title={`Loading ${what}…`} />;
}

export function LoadFailed({ what }: { what: string }) {
  return (
    <Notice
      role="alert"
      title={`Couldn't load ${what}`}
      action={
        <button type="button" className="button-line" onClick={() => window.location.reload()}>
          Reload the page
        </button>
      }
    >
      Check your connection, then try again.
    </Notice>
  );
}
