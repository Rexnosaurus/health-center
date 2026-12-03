"use client"

import { ReactNode, useEffect, useState } from "react";

export default function ModalWarn(
    {
        state,
        stateUpdater,
        content
    } : {
        state: boolean,
        stateUpdater: (crState: boolean) => void,
        content: ReactNode
    }
) {
    return (
        <div className={`${state ? "visible opacity-100" : "invisible opacity-0"}
        absolute flex w-screen h-screen top-0 left-0 bg-black/50 justify-center items-center z-100`}
        onClick={(e) => {
            e.stopPropagation();
            stateUpdater(false);
        }}>
            <div className="w-fit h-fit"
            onClick={(e) => {
                e.stopPropagation();
            }}>
                {content}
            </div>
        </div>
    );
}