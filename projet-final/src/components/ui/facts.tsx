type FactsProps = {
  items: [label: string, value: string | number][];
};

export function Facts({ items }: FactsProps) {
  return (
    <dl>
      {items.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-6 border-b border-line py-2.5">
          <dt className="shrink-0 text-muted">{label}</dt>
          <dd className="min-w-0 text-right font-mono break-all">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
