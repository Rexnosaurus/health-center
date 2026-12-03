"use client";

import { twMerge } from "tailwind-merge";

export default function Modal(
    { 
        state,
        stateSetter,
        modalWindowClassName,
        modalWindowInAnimation,
        children
    } : {
        state: boolean,
        stateSetter: (value: any) => void,
        modalWindowClassName?: string,
        modalWindowInAnimation?: string,
        children: React.ReactNode
    }
) {
    const popInAnimation = modalWindowInAnimation ?? `${state ? "visible opacity-100 scale-100" : "invisible opacity-0 scale-90"} transition-transform duration-150 ease-in-out`;
    return (
        <div className={`fixed left-0 top-0 flex items-center justify-center bg-black/50 w-screen h-screen ${state ? "visible" : "invisible"} z-50`}
            onClick={(e) => {
                stateSetter(false);
                e.stopPropagation();
            }}>
                <div className={twMerge(`flex items-center justify-center bg-white w-fit max-w-[60%] h-fit rounded-3xl px-9 py-6 ${popInAnimation}`, `${modalWindowClassName}`)}
                    onClick={(e) => e.stopPropagation()}>
                    { children }
                </div>
            </div>
    )
}