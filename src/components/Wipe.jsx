const blocks = Array.from({ length: 96 }, (_, i) => ({
  // Closes from the left and opens the same way, with ragged edges.
  delay: (i % 12) * 24 + ((i * 37) % 7) * 14,
}));

// A curtain of big pixels between two places. `phase` is "close" or "open".
function Wipe({ phase }) {
  return (
    <div className={`wipe is-${phase}`} aria-hidden="true">
      {blocks.map(({ delay }, i) => (
        <i key={i} style={{ animationDelay: `${delay}ms` }} />
      ))}
    </div>
  );
}

export default Wipe;
