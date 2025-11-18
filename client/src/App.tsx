import { useEffect, useState } from "react";
import { Link, Route, Routes } from "react-router";

import AppHeader from "./components/AppHeader";
import CheckInStationPage from "./pages/CheckInStation";
import HeadJudgeViewPage from "./pages/HeadJudgeView";
import JudgeStationPage from "./pages/JudgeStation";
import TestPage from "./pages/test";
import EventsAdminPage from "./pages/Events";
const boxes = [
    {
        id: "box-1",
        title: "Judge Station",
        description: "Input Scores, see startlists",
        accent: "from-rose-500/80 to-orange-500/70",
        path: "judge-station",
    },
    {
        id: "box-2",
        title: "Check In Station",
        description:
            "Analyze engagement trends with contextual highlights to better prioritize outreach and follow-ups.",
        accent: "from-sky-500/80 to-indigo-500/70",
        path: "check-in-station",
    },
    {
        id: "box-3",
        title: "Head Judge View",
        description:
            "Track pacing and projections so that resource planning matches real demand before it peaks.",
        accent: "from-emerald-500/80 to-teal-500/70",
        path: "head-judge-view",
    },
];

function App() {
    const [isDarkMode, setIsDarkMode] = useState(() => {
        if (typeof window === "undefined") return true;
        return window.matchMedia("(prefers-color-scheme: dark)").matches;
    });

    useEffect(() => {
        document.documentElement.classList.toggle("dark", isDarkMode);
    }, [isDarkMode]);

    const toggleTheme = () => setIsDarkMode((prev) => !prev);

    return (
        <div className="flex min-h-screen h-[100dvh] flex-col bg-slate-50 text-slate-900 transition-colors duration-500 dark:bg-slate-950 dark:text-white">
            <AppHeader isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
            <main className="flex-1 overflow-auto">
                <Routes>
                    <Route index element={<HomeView boxes={boxes} />} />
                    <Route path="judge-station" element={<JudgeStationPage />} />
                    <Route path="check-in-station" element={<CheckInStationPage />} />
                    <Route path="head-judge-view" element={<HeadJudgeViewPage />} />
                    <Route path="test" element={<TestPage />} />
                    <Route path="events" element={<EventsAdminPage />} />
                </Routes>
            </main>
            <nav className="border-t border-slate-200/70 px-4 py-3 text-[0.6rem] uppercase tracking-[0.4em] text-slate-400 dark:border-slate-800/60 dark:text-slate-500">
                Internal scroll mode • best with newest browsers
            </nav>
        </div>
    );
}

type HomeViewProps = {
    boxes: typeof boxes;
};

function HomeView({ boxes }: HomeViewProps) {
    return (
        <section className="min-h-full flex items-center justify-center px-4 py-12 transition-colors duration-500 bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
            <div className="w-full max-w-6xl space-y-8">
                <header className="space-y-2">
                    <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">
                        OCF Comp Manager
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-6">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-semibold">
                                Select A Mode
                            </h1>
                            <p className="text-slate-600 dark:text-slate-300 max-w-2xl">
                                The selected mode will save on the device
                            </p>
                        </div>
                    </div>
                </header>

                <div className="grid gap-6 md:grid-cols-3">
                    {boxes.map((box) => (
                        <article
                            key={box.id}
                            className={`group relative h-64 rounded-3xl bg-gradient-to-br ${box.accent} p-6 shadow-2xl shadow-black/40 transition-all duration-300 transform hover:-translate-y-2 hover:scale-[1.02] hover:shadow-black/60`}
                        >
                            <div className="flex flex-col h-full justify-between">
                                <div>
                                    <p className="text-sm uppercase tracking-[0.4em] text-white/70">
                                        {box.id.replace("box-", "")}
                                    </p>
                                    <h2 className="text-2xl font-semibold mt-3">
                                        {box.title}
                                    </h2>
                                    <p className="mt-2 text-slate-100/80 text-sm leading-relaxed">
                                        {box.description}
                                    </p>
                                </div>
                                <Link
                                    to={`/${box.path}`}
                                    className="self-start rounded-full border border-white/40 px-4 py-1 text-xs font-semibold tracking-wide uppercase text-white/90 transition-colors duration-200 group-hover:bg-white/10"
                                >
                                    Explore
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default App;
