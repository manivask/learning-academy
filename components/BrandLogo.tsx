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
      <path d="M32 44V35" stroke="#0EA5A4" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M32 39C20 39 13 31 13 19C25 17 33 24 34 36" fill="#0EA5A4" />
      <path
        d="M32 38C30 24 37 12 51 11C54 24 48 36 34 41"
        fill="#16A34A"
        stroke="#0F2040"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <g stroke="#FFFFFF" strokeWidth="1.15">
        <path d="M19 24L25 28L30 22M25 28L29 33M38 30L43 23L47 27M43 23L41 17" />
      </g>
      <g fill="#FFFFFF">
        <circle cx="19" cy="24" r="1.7" />
        <circle cx="25" cy="28" r="2" />
        <circle cx="30" cy="22" r="1.6" />
        <circle cx="29" cy="33" r="1.5" />
        <circle cx="38" cy="30" r="1.7" />
        <circle cx="43" cy="23" r="2.1" />
        <circle cx="47" cy="27" r="1.5" />
        <circle cx="41" cy="17" r="1.6" />
      </g>
      <path d="M19 43H45L42.5 56Q42.2 58 40 58H24Q21.8 58 21.5 56Z" fill="#0F2040" />
      <rect x="17.5" y="40.5" width="29" height="4.5" rx="2" fill="#0EA5A4" stroke="#0F2040" strokeWidth="1.2" />
      <text
        x="32"
        y="54"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="8.5"
        fontWeight="700"
        fill="#FFFFFF"
        textAnchor="middle"
      >
        AI
      </text>
    </svg>
  );
}
