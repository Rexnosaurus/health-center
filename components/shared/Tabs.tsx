"use client";

import { useState, type ReactNode } from "react";

export type TabItem = {
    id: string;
    label: string;
    content: ReactNode;
};

type TabsProps = {
    tabs: TabItem[];
    defaultTabId?: string;
    /** Classes applied to the active tab's content wrapper. */
    contentClassName?: string;
};

export default function Tabs({ tabs, defaultTabId, contentClassName = "" }: TabsProps) {
    const [activeId, setActiveId] = useState(defaultTabId ?? tabs[0]?.id);

    const onKeyDown = (e: React.KeyboardEvent, index: number) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        const next = tabs[(index + dir + tabs.length) % tabs.length];
        setActiveId(next.id);
        document.getElementById(`tab-${next.id}`)?.focus();
    };

    const active = tabs.find((t) => t.id === activeId) ?? tabs[0];

    return (
        <div className="flex flex-col gap-4 flex-1 min-h-0">
            <div
                role="tablist"
                className="flex gap-1 overflow-x-auto overflow-y-hidden shrink-0 shadow-[inset_0_-1px_0_0_#e2e8f0] -mx-2 px-2"
            >
                {tabs.map((tab, i) => {
                    const selected = tab.id === active.id;
                    return (
                        <button
                            key={tab.id}
                            id={`tab-${tab.id}`}
                            role="tab"
                            type="button"
                            aria-selected={selected}
                            aria-controls={`panel-${tab.id}`}
                            tabIndex={selected ? 0 : -1}
                            onClick={() => setActiveId(tab.id)}
                            onKeyDown={(e) => onKeyDown(e, i)}
                            className={`whitespace-nowrap px-4 py-2 text-sm font-medium select-none border-b-2 transition-colors ${
                                selected
                                    ? "border-slate-800 text-slate-900"
                                    : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                            }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            <div
                role="tabpanel"
                id={`panel-${active.id}`}
                aria-labelledby={`tab-${active.id}`}
                className={`flex-1 min-h-0 md:overflow-y-auto md:pr-2 ${contentClassName}`}
            >
                {active.content}
            </div>
        </div>
    );
}
