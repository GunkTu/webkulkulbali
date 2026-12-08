export function OrnamentDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`pembatas-ornamen ${className}`}>
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        className="text-emas-500"
      >
        <path
          d="M10 2 L14 10 L10 18 L6 10 Z"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <circle cx="10" cy="10" r="2" fill="currentColor" />
      </svg>
    </div>
  );
}
