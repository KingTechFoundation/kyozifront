interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = "h-10 w-10" }: BrandMarkProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white shadow-xs ring-1 ring-inset ring-white/10 ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 36 36"
        className="h-[62%] w-[62%]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M7 7V29"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M19 7L9.5 18L20 29"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M27.5 11V29"
          stroke="#48BB8E"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="27.5" cy="7" r="2" fill="#48BB8E" />
      </svg>
    </span>
  );
}
