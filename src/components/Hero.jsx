// The pixel character. The world changes its pose through data-pose.
function Hero({ sheet, className = "", ref }) {
  return (
    <span
      ref={ref}
      className={`hero ${className}`}
      data-pose="0"
      style={sheet ? { backgroundImage: `url(${sheet})` } : undefined}
      aria-hidden="true"
    />
  );
}

export default Hero;
