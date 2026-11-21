'use client';

import { ChevronLeft } from "lucide-react"
import { useRouter } from "next/navigation"

export default function BackButton({className, textClassName} : {className?: string, textClassName?: string}) {
    const router = useRouter();

    return (
        <div className={`flex flex-row items-center select-none cursor-pointer ${className}`} onClick={() => router.back()}>
            <ChevronLeft className="items-center ml-[-7px]" />
            <h1 className={`relative translate-y-[1px] flex items-center justify-center h-full text-lg ${textClassName}`}>
                Back
            </h1>
        </div>
    )
}