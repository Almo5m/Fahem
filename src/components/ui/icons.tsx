import type { ReactNode, SVGProps } from "react";

type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & { size?: number };

function Base({ size = 22, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const HomeIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="M4 11.5 12 5l8 6.5" />
    <path d="M6 10.5V19h4.5v-4.5h3V19H18v-8.5" />
  </Base>
);

export const ChartIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="M5 19V11" />
    <path d="M12 19V5" />
    <path d="M19 19v-6" />
  </Base>
);

export const TrophyIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
    <path d="M8 6H5.5a1 1 0 0 0-1 1.1C4.8 9.4 6 10.6 8 11" />
    <path d="M16 6h2.5a1 1 0 0 1 1 1.1c-.3 2.3-1.5 3.5-3.5 3.9" />
    <path d="M12 13v4M8.5 20h7M10 17h4" />
  </Base>
);

export const MoreIcon = (props: IconProps) => (
  <Base {...props}>
    <circle cx="5.5" cy="12" r="1" fill="currentColor" />
    <circle cx="12" cy="12" r="1" fill="currentColor" />
    <circle cx="18.5" cy="12" r="1" fill="currentColor" />
  </Base>
);

export const FlameIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="M12 3c.5 3-1.5 4.5-3 6.5C7.4 11.600 7 13 7 14.500A5 5 0 0 0 12 20a5 5 0 0 0 5-5.500c0-2-1-3.500-2-4.500-.2 1.200-.8 2-1.600 2.400C13.800 9 13.200 5.500 12 3Z" />
  </Base>
);

export const CheckIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="m5 12.500 4.500 4.500L19 7.500" />
  </Base>
);

export const CloseIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="m6 6 12 12M18 6 6 18" />
  </Base>
);

export const SpeakerIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="M5 10v4h3l4 3.500v-11L8 10H5Z" />
    <path d="M15.500 9.500a3.500 3.500 0 0 1 0 5" />
    <path d="M18 7a7 7 0 0 1 0 10" />
  </Base>
);

export const MicIcon = (props: IconProps) => (
  <Base {...props}>
    <rect x="9" y="3.500" width="6" height="10" rx="3" />
    <path d="M6 11.500a6 6 0 0 0 12 0M12 17.500V21" />
  </Base>
);

/** Points toward the start of the line, so it mirrors correctly in right-to-left screens. */
export const BackIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="M9 6l6 6-6 6" />
  </Base>
);

export const SunIcon = (props: IconProps) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400" />
  </Base>
);

export const MoonIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="M19 14.500A7.500 7.500 0 0 1 9.500 5a7.500 7.500 0 1 0 9.500 9.500Z" />
  </Base>
);

export const LockIcon = (props: IconProps) => (
  <Base {...props}>
    <rect x="5.500" y="10.500" width="13" height="9" rx="2" />
    <path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500" />
  </Base>
);

export const SparkIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="M12 4v4M12 16v4M4 12h4M16 12h4M7 7l2 2M15 15l2 2M17 7l-2 2M9 15l-2 2" />
  </Base>
);

export const BookIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="M5 5.5A1.5 1.5 0 0 1 6.5 4H18v14H6.5A1.5 1.5 0 0 0 5 19.5z" />
    <path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H18v-3" />
    <path d="M9 8h5" />
  </Base>
);

/** Points to the left, which is "forward" on right-to-left screens. */
export const ArrowIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="M19 12H5" />
    <path d="m11 6-6 6 6 6" />
  </Base>
);

export const StarIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z" />
  </Base>
);

export const TargetIcon = (props: IconProps) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="4.5" />
    <circle cx="12" cy="12" r="0.8" />
  </Base>
);

export const CalendarIcon = (props: IconProps) => (
  <Base {...props}>
    <rect x="4" y="5.5" width="16" height="14.5" rx="2.5" />
    <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
  </Base>
);

export const UsersIcon = (props: IconProps) => (
  <Base {...props}>
    <circle cx="9" cy="9" r="3.2" />
    <path d="M3.5 19c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6" />
    <path d="M16 6.2a3.2 3.2 0 0 1 0 5.6M17.5 14.6c1.7.5 2.7 1.9 3 4.4" />
  </Base>
);
