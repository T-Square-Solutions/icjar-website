export function GeometricPattern({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      width="100%"
      height="100%"
    >
      <defs>
        <pattern
          id="islamic-star-grid"
          width="64"
          height="64"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M32 4 L40 24 L60 32 L40 40 L32 60 L24 40 L4 32 L24 24 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.75"
          />
          <circle
            cx="32"
            cy="32"
            r="6"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.6"
          />
          <path
            d="M0 0 L12 12 M64 0 L52 12 M0 64 L12 52 M64 64 L52 52"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.5"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#islamic-star-grid)" />
    </svg>
  );
}

