import { getHooks } from "@/lib/github";
import HookGrid from "@/components/HookGrid";

export default async function Home() {
  const hooks = await getHooks();

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-16">
      <header className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight">HookHub</h1>
        <p className="mt-3 text-lg text-foreground/60">
          Browse open-source hooks for Claude Code&apos;s lifecycle events.
        </p>
      </header>
      <HookGrid hooks={hooks} />
    </main>
  );
}
