type P = { className?: string };
const base = "h-6 w-6";
function S({ className, children }: P & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className ?? base} aria-hidden="true">
      {children}
    </svg>
  );
}

export const IconChat = (p: P) => <S {...p}><path d="M4 5h16v11H8l-4 4z" /><path d="M8 9h8M8 12h5" /></S>;
export const IconBot = (p: P) => <S {...p}><rect x="4" y="8" width="16" height="11" rx="3" /><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16h5" /><circle cx="12" cy="3.5" r="1" /><path d="M2 12v3M22 12v3" /></S>;
export const IconSpark = (p: P) => <S {...p}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="M19 16l.7 1.8L21.5 18.5l-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z" /></S>;
export const IconUsers = (p: P) => <S {...p}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14.2c2.9.3 5 2.7 5 5.8" /></S>;
export const IconSend = (p: P) => <S {...p}><path d="M21 3L10 14" /><path d="M21 3l-7 18-4-7-7-4z" /></S>;
export const IconChart = (p: P) => <S {...p}><path d="M4 20V4" /><path d="M4 20h16" /><rect x="7" y="12" width="3" height="5" /><rect x="12" y="8" width="3" height="9" /><rect x="17" y="5" width="3" height="12" /></S>;
export const IconFlow = (p: P) => <S {...p}><rect x="3" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="10" width="7" height="5" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /><path d="M6.5 8v8M10 5.5h4.5a3 3 0 0 1 3 3V10M10 18.5h4.5a3 3 0 0 0 3-3V15" /></S>;
export const IconShield = (p: P) => <S {...p}><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></S>;
export const IconClock = (p: P) => <S {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></S>;
export const IconTag = (p: P) => <S {...p}><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.3" /></S>;
export const IconInbox = (p: P) => <S {...p}><path d="M3 13l3-8h12l3 8v6H3z" /><path d="M3 13h5l1.5 2.5h5L16 13h5" /></S>;
export const IconTemplate = (p: P) => <S {...p}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></S>;
export const IconBolt = (p: P) => <S {...p}><path d="M13 2L4 14h7l-1 8 9-12h-7z" /></S>;
export const IconCheck = (p: P) => <S {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></S>;
export const IconPlug = (p: P) => <S {...p}><path d="M9 7V3M15 7V3" /><path d="M6 7h12v4a6 6 0 0 1-12 0z" /><path d="M12 17v4" /></S>;
export const IconSheet = (p: P) => <S {...p}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M4 9h16M4 15h16M10 3v18" /></S>;
export const IconCalendar = (p: P) => <S {...p}><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></S>;
export const IconTarget = (p: P) => <S {...p}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" /></S>;
export const IconBuilding = (p: P) => <S {...p}><rect x="4" y="3" width="11" height="18" rx="1" /><path d="M15 9h5v12h-5M7.5 7h4M7.5 11h4M7.5 15h4" /></S>;
export const IconCart = (p: P) => <S {...p}><path d="M3 4h2.5l2.2 11h10.6L20.5 7H7" /><circle cx="9" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /></S>;
export const IconBook = (p: P) => <S {...p}><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5" /></S>;
export const IconHeart = (p: P) => <S {...p}><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" /></S>;
export const IconFood = (p: P) => <S {...p}><path d="M5 3v8a2 2 0 0 0 2 2v8M9 3v8M7 3v8" /><path d="M17 21V3c-2 1-3 4-3 7h3" /></S>;
export const IconMega = (p: P) => <S {...p}><path d="M3 10v4h4l7 4V6L7 10z" /><path d="M17 9a4 4 0 0 1 0 6M7 14l1 5h2" /></S>;
export const IconPhone = (p: P) => <S {...p}><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M10.5 18.5h3" /></S>;
export const IconArrow = (p: P) => <S {...p}><path d="M5 12h14M13 6l6 6-6 6" /></S>;
