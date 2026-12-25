'use client';

interface NavbarProps {
  isDarkText: boolean;
  onNavigate: (selector: string) => void;
  onOpenPackModal: () => void;
}

const LINKS = [
  { label: 'Story', target: '#story' },
  { label: 'Serve', target: '#serve' },
  { label: 'Pack', target: '#pack' },
] as const;

export default function Navbar({
  isDarkText,
  onNavigate,
  onOpenPackModal,
}: NavbarProps) {
  return (
    <header className="fixed top-0 inset-x-0 z-40 pointer-events-none">
      <nav
        className={`mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-12 md:py-6 transition-colors duration-500 ${
          isDarkText ? 'text-[#18181B]' : 'text-white'
        }`}
      >
        {/* Minimal clean MOJO brand mark */}
        <button
          type="button"
          onClick={() => onNavigate('#hero')}
          className="pointer-events-auto inline-flex items-center gap-2.5 focus:outline-none group"
          aria-label="mojo home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#141414] text-white transition-transform duration-300 group-hover:scale-105">
            <span className="font-sans text-[11px] font-extrabold tracking-[-0.06em] -rotate-[42deg] leading-none">
              mojo
            </span>
          </span>
          <span className="font-sans text-lg font-extrabold tracking-[-0.04em]">
            mojo
          </span>
        </button>

        {/* 3 quiet editorial links + one clean subtle pill button */}
        <div className="pointer-events-auto flex items-center gap-6 sm:gap-8">
          <div className="hidden sm:flex items-center gap-7">
            {LINKS.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => onNavigate(item.target)}
                className="text-sm font-medium opacity-75 transition-opacity duration-200 hover:opacity-100"
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenPackModal}
            className={`rounded-full border px-4 py-2 text-sm font-medium backdrop-blur-md transition-all duration-300 ${
              isDarkText
                ? 'border-[#18181B]/15 bg-[#18181B]/[0.05] text-[#18181B] hover:bg-[#18181B] hover:text-white'
                : 'border-white/25 bg-white/12 text-white hover:bg-white hover:text-[#18181B]'
            }`}
          >
            Order Pack
          </button>
        </div>
      </nav>
    </header>
  );
}
