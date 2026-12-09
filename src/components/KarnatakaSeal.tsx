interface KarnatakaSealProps {
  className?: string;
}

export function KarnatakaSeal({ className = 'w-9 h-9' }: KarnatakaSealProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="32"
        cy="32"
        r="29"
        fill="#FFFFFF"
        stroke="#B45309"
        strokeWidth="2"
      />
      <circle
        cx="32"
        cy="32"
        r="24"
        fill="#F8F6F1"
        stroke="#1B3B6F"
        strokeWidth="1.2"
      />
      {/* Vidhana Soudha inspired central dome & colonnade crest */}
      <path d="M32 13L34.5 18H29.5L32 13Z" fill="#B45309" />
      <path
        d="M24 25C24 20.5 27.5 17.5 32 17.5C36.5 17.5 40 20.5 40 25H24Z"
        fill="#1B3B6F"
      />
      <rect x="17" y="25" width="30" height="3" fill="#B45309" />
      <rect x="19" y="29" width="3" height="12" fill="#1B3B6F" />
      <rect x="25.5" y="29" width="3" height="12" fill="#1B3B6F" />
      <rect x="35.5" y="29" width="3" height="12" fill="#1B3B6F" />
      <rect x="42" y="29" width="3" height="12" fill="#1B3B6F" />
      <rect x="15" y="41" width="34" height="3" fill="#991B1B" />
      <path d="M22 47H42" stroke="#B45309" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
