// Drawn article covers, one per category.
const art: Record<string, React.ReactNode> = {
  AI: (
    <>
      <circle cx="100" cy="60" r="14" />
      <circle cx="100" cy="60" r="30" />
      <circle cx="100" cy="60" r="46" />
      <circle cx="100" cy="60" r="62" opacity=".4" />
      <circle cx="146" cy="60" r="5" className="f" />
    </>
  ),
  Growth: (
    <>
      <path d="M10 100 50 84 90 88 130 54 190 16" />
      <path d="M10 110H190M50 84V110M90 88V110M130 54V110" opacity=".4" />
      <circle cx="190" cy="16" r="5" className="f" />
    </>
  ),
  Product: [0, 1, 2, 3].flatMap((c) =>
    [0, 1].map((r) => (
      <rect
        key={`${c}-${r}`}
        x={32 + c * 36}
        y={26 + r * 36}
        width="28"
        height="28"
        rx="7"
        className={c === 2 && r === 0 ? 'f' : undefined}
      />
    ))
  ),
  Design: (
    <>
      <circle cx="80" cy="60" r="38" />
      <circle cx="120" cy="60" r="38" />
      <rect x="62" y="22" width="76" height="76" rx="10" opacity=".4" />
      <circle cx="100" cy="60" r="5" className="f" />
    </>
  ),
};

export default function Cover({ category }: { category: string }) {
  return (
    <div className="cover" aria-hidden="true">
      <svg viewBox="0 0 200 120">{art[category] ?? art.AI}</svg>
    </div>
  );
}
