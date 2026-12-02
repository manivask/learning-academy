export function BrandLogo({
  size = 40,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="60" height="60" rx="18" fill="#FFFFFF" />
      <rect x="2" y="2" width="60" height="60" rx="18" stroke="#0F2040" strokeWidth="2.5" />
      <path d="M32 53V35" stroke="#0EA5A4" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M32 39C20 39 13 31 13 19C25 17 33 24 34 36" fill="#0EA5A4" />
      <path
        d="M32 38C30 24 37 12 51 11C54 24 48 36 34 41"
        fill="#16A34A"
        stroke="#0F2040"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M42 17.5L43.8 21.7L48 23.5L43.8 25.3L42 29.5L40.2 25.3L36 23.5L40.2 21.7L42 17.5Z"
        fill="#FFFFFF"
      />
      <circle cx="23" cy="27" r="1.5" fill="#FFFFFF" />
    </svg>
  );
}
