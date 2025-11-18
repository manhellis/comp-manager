import { Link } from "react-router";

const focusAreas = [
    {
        title: "Validated scoring",
        detail: "Ruleset checks and instant error prompts keep every entry accountable.",
    },
    {
        title: "Start list clarity",
        detail: "Lane assignments, bibs, and tentative runs live next to scoring panels.",
    },
    {
        title: "Notes & alerts",
        detail: "Describe why a score changed or highlight a missed warm-up and share it instantly.",
    },
];

export default function JudgeStationPage() {
    return (
        <section className="min-h-full bg-slate-50 px-4 py-12 text-slate-900 transition-colors duration-500 dark:bg-slate-950 dark:text-white">
            <div className="mx-auto max-w-5xl space-y-10">
                <header className="space-y-4">
                    <p className="text-xs uppercase tracking-[0.4em] text-slate-500 dark:text-slate-300">
                        Mode detail
                    </p>
                    <h1 className="text-4xl font-semibold text-slate-900 dark:text-white">
                        Judge Station
                    </h1>
                    <p className="text-slate-600 dark:text-slate-300">
                        Score entries, start lists, and realtime feedback live in one canvas so judges never lose
                        their place while managing the heat schedule.
                    </p>
                </header>

                <div className="grid gap-6 md:grid-cols-2">
                    <article className="rounded-3xl border border-slate-200/60 bg-white/80 p-6 shadow-2xl shadow-black/5 transition-colors duration-200 dark:border-slate-800/60 dark:bg-slate-900/60">
                        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">
                            Live sync
                        </p>
                        <h2 className="mt-3 text-2xl font-semibold">Scoreboard & timeline</h2>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            Pushing results to the scoreboard and syncing multiple judge tablets happens automatically,
                            so you can focus on adjudication instead of window glazing.
                        </p>
                    </article>
                    <article className="rounded-3xl border border-slate-200/60 bg-white/80 p-6 shadow-2xl shadow-black/5 transition-colors duration-200 dark:border-slate-800/60 dark:bg-slate-900/60">
                        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">
                            Score entry
                        </p>
                        <h2 className="mt-3 text-2xl font-semibold">Validated inputs</h2>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            Drop-downs, split timers, and rating grids match the discipline so judges never mis-key
                            results under pressure.
                        </p>
                    </article>
                </div>

                <section className="space-y-6 rounded-3xl border border-slate-200/60 bg-white/70 p-6 shadow-2xl shadow-black/5 transition-colors duration-200 dark:border-slate-800/60 dark:bg-slate-900/70">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                        Focus areas
                    </h3>
                    <div className="grid gap-4 md:grid-cols-3">
                        {focusAreas.map((item) => (
                            <article
                                key={item.title}
                                className="rounded-2xl border border-slate-200/60 bg-slate-50/60 p-4 text-sm dark:border-slate-800/60 dark:bg-slate-950/40"
                            >
                                <p className="font-semibold text-slate-900 dark:text-white">
                                    {item.title}
                                </p>
                                <p className="mt-2 text-slate-600 dark:text-slate-300 leading-relaxed">
                                    {item.detail}
                                </p>
                            </article>
                        ))}
                    </div>
                </section>

                <Link
                    to="/"
                    className="inline-flex items-center justify-center rounded-full border border-slate-200 px-6 py-2 text-xs font-semibold uppercase tracking-[0.4em] text-slate-700 transition-colors duration-200 hover:border-slate-400 dark:border-slate-700 dark:text-slate-200"
                >
                    Back to mode board
                </Link>
            </div>
        </section>
    );
}
