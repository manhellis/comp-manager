import { Link } from "react-router";


type AppHeaderProps = {
    isDarkMode: boolean;
    toggleTheme: () => void;
};

function AppHeader({ isDarkMode, toggleTheme }: AppHeaderProps) {
    return (
        <header className="flex flex-col gap-2 border-b border-slate-200/70 px-4 pb-4 pt-6 text-lg uppercase tracking-[0.4em] text-slate-500 dark:border-slate-800/60 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:text-[0.65rem]">
            <div>
                <p>OCF Comp Manager</p>
                <p className="text-[0.6rem] normal-case tracking-[0.2em] text-slate-400 dark:text-slate-500">
                    Native layout preview
                </p>
            </div>
            <Link
            to={'/testpage'}
            >
                test
            </Link>
            <button
                type="button"
                className="self-start rounded-full border border-slate-300/80 px-5 py-2 text-[0.6rem] font-semibold tracking-[0.3em] uppercase transition-colors duration-200 bg-white text-slate-900 shadow-sm shadow-slate-900/5 hover:border-slate-400 dark:border-slate-600/60 dark:bg-slate-900 dark:text-white dark:shadow-black/40"
                onClick={toggleTheme}
            >
                {isDarkMode ? "Switch to light" : "Switch to dark"}
            </button>
        </header>
    );
}

export default AppHeader;
