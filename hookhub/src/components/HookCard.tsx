import type { Hook } from "@/lib/github";

const CATEGORY_COLORS: Record<string, string> = {
  Workflow: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  Notifications: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  Git: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  Formatting: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  Security: "bg-red-500/10 text-red-600 dark:text-red-400",
  Logging: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  Testing: "bg-green-500/10 text-green-600 dark:text-green-400",
};

export default function HookCard({ hook }: { hook: Hook }) {
  const badgeClass =
    CATEGORY_COLORS[hook.category] ?? "bg-foreground/10 text-foreground";
  const href = hook.htmlUrl ?? `https://github.com/${hook.repo}`;

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-foreground/10 bg-background p-6 transition-all hover:border-foreground/25 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-base font-semibold leading-snug">{hook.name}</h2>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}
        >
          {hook.category}
        </span>
      </div>

      <p className="flex-1 text-sm leading-relaxed text-foreground/70">
        {hook.description}
      </p>

      <div className="flex items-center justify-between gap-3">
        {hook.ownerAvatarUrl && hook.owner ? (
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={hook.ownerAvatarUrl}
              alt={hook.owner}
              width={20}
              height={20}
              className="rounded-full"
            />
            <span className="text-xs text-foreground/50">{hook.owner}</span>
          </div>
        ) : (
          <span className="text-xs text-foreground/40">{hook.repo}</span>
        )}

        <div className="flex items-center gap-3">
          {hook.stars !== undefined && (
            <span className="flex items-center gap-1 text-xs text-foreground/50">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z" />
              </svg>
              {hook.stars.toLocaleString()}
            </span>
          )}
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
          >
            View repo →
          </a>
        </div>
      </div>
    </div>
  );
}
