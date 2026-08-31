import Footer from '@/components/Footer';
import HookBrowser from '@/components/HookBrowser';
import HeroTerminal from '@/components/heros/HeroTerminal';
import { Hook } from '@/types/hook';
import hooksData from '@/data/hooks.json';

export default function Home() {
  const hooks: Hook[] = hooksData.hooks as Hook[];

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Hero */}
      <HeroTerminal />

      <HookBrowser hooks={hooks} />

      {/* Footer */}
      <Footer />
    </div>
  );
}
