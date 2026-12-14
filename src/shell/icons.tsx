import type { ReactNode } from "react";

const Svg = ({ children }: { children: ReactNode }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

export const HomeIcon = () => <Svg><path d="M4 11l8-7 8 7v9H4z" /></Svg>;
export const LoansIcon = () => <Svg><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 11h18" /></Svg>;
export const PersonIcon = () => <Svg><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6" /></Svg>;
export const BellIcon = () => <Svg><path d="M6 17V11a6 6 0 0112 0v6l2 2H4z" /><path d="M10 21h4" /></Svg>;
export const GearIcon = () => (
  <Svg>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </Svg>
);
export const HelpIcon = () => <Svg><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01" /></Svg>;
export const LogoutIcon = () => <Svg><path d="M14 4h5v16h-5M3 12h11M7 8l-4 4 4 4" /></Svg>;
export const ChevronIcon = () => <Svg><path d="M9 6l6 6-6 6" /></Svg>;
export const BackIcon = () => <Svg><path d="M15 6l-6 6 6 6" /></Svg>;
export const LockIcon = () => <Svg><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></Svg>;
export const ShieldIcon = () => <Svg><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" /></Svg>;
export const CheckIcon = () => <Svg><path d="M5 12l5 5 9-10" /></Svg>;
export const PhoneIcon = () => <Svg><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></Svg>;
export const DocIcon = () => <Svg><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" /></Svg>;
export const BoltIcon = () => <Svg><path d="M13 3L5 14h6l-1 7 8-11h-6z" /></Svg>;
export const PinIcon = () => <Svg><path d="M12 21s7-6 7-11a7 7 0 00-14 0c0 5 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></Svg>;
