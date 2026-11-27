"use client"

import LineSeparator from "@/components/layout/LineSeparator";
import { Settings2 } from "lucide-react";
import { useState } from "react";


/*
    HIGHLY EXPERMIENTAL MODULE!
    DO NOT IMPLEMENT.

    - Yuuna
*/

export interface Options {
    [key: string]: {
        label: string,
        value: unknown,
    }
}

export default function ViewOptions(
    {
        options
    } : {
        options: Options
    }) {
    const [viewState, setViewState] = useState(false);

    return (
        <div>
            <Settings2 className="mb-2 cursor-pointer" onClick={() => {
                setViewState(!viewState);
            }} />


            {/* Main options window; BG/parent */}
            <div className={`${viewState ? "" : "hidden"} fixed origin-[0_0] top-0 left-0 pt-12 flex items-center justify-center w-full h-full bg-black/15`} onClick={() => {
                setViewState(!viewState);
            }}>
                {/* Options container */}
                <div className="flex flex-col w-[60%] h-[80%] px-8 py-5 rounded-3xl bg-white border-2 border-black/50"
                onClick={(e) => e.stopPropagation()}>
                    <section className="flex flex-col w-full h-fit" onClick={(e) => e.stopPropagation()}>
                        <header>
                            <h1 className="text-2xl font-medium text-slate-800 tracking-tight leading-relaxed select-none">
                                View Settings
                            </h1>
                        </header>

                        <LineSeparator />

                        <div className="flex flex-col w-full h-fit">
                            <button onClick={() => {(options["test"].value as number) += 1;
                                console.log(options["test"].value)}}>
                                test button
                            </button>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}

function DropdownField({values} : {values: string[]}) {
    return (
        <div className="grid grid-[auto_1fr] w-1/4 h-fit border rounded-4xl">
            <p>{ values[0] }</p>
        </div>
    )
}

function Setting({label, type, values}: {label: string, type: "dropdown" | "toggle", values?: string[]}) {
    return (
        <div className={`grid grid-cols-[auto_1fr] w-full h-fit`}>
            <p>{ label }</p>
            {(() => {
                switch(type) {
                    case "dropdown":
                        return 
                    case "toggle":
                }
            })()}
        </div>
    );
}