import { AppView } from '../types';

interface StudioHeaderProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onNewVideo: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'studio', label: 'Studio' },
  { id: 'voice', label: 'Voice Lab' },
  { id: 'storyboard', label: 'Storyboard' },
  { id: 'projects', label: 'Projects' },
  { id: 'blueprint', label: 'Blueprint' },
];

export function StudioHeader({ activeView, onSelectView, onNewVideo }: StudioHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#232C3D] bg-[#0B0E14]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark only */}
        <button
          type="button"
          onClick={() => onSelectView('studio')}
          className="cursor-pointer whitespace-nowrap shrink-0 font-[var(--font-display)] text-lg font-bold tracking-tight text-[#EDF1F7] transition-colors hover:text-white"
        >
          AutoReel
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative cursor-pointer whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors ${
                  active ? 'text-[#EDF1F7]' : 'text-[#8F9BB0] hover:text-[#EDF1F7]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#E05A2B]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onNewVideo}
            className="cursor-pointer whitespace-nowrap shrink-0 rounded-md bg-[#E05A2B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#EB6A3D]"
          >
            New Video
          </button>
        </div>
      </div>

      {/* Compact mobile tab strip */}
      <nav
        aria-label="Mobile"
        className="flex items-center gap-5 overflow-x-auto border-t border-[#232C3D]/70 px-4 py-2 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`cursor-pointer whitespace-nowrap shrink-0 text-xs font-medium transition-colors ${
                active ? 'text-[#E05A2B]' : 'text-[#8F9BB0]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
