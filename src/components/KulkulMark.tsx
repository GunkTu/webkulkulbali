export function KulkulMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Atap bale kulkul */}
      <path d="M6 14 L24 5 L42 14" />
      <path d="M10 14 H38" />
      {/* Tiang */}
      <path d="M12 14 V41" />
      <path d="M36 14 V41" />
      <path d="M6 41 H42" />
      {/* Kulkul menggantung */}
      <rect x="18" y="18" width="12" height="18" rx="5" />
      <path d="M24 10 V18" />
      {/* Pemukul */}
      <path d="M31 30 L36 35" />
      <circle cx="37" cy="36" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}
