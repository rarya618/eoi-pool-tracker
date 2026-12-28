/** A row of key figures. */
export default function Stats({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="flex flex-wrap gap-x-12 gap-y-5">
      {items.map((s) => (
        <div key={s.label} className="flex flex-col-reverse justify-end">
          <dt className="mt-1 text-sm text-muted">{s.label}</dt>
          <dd className="text-3xl font-extrabold leading-tight [font-stretch:112%]">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
