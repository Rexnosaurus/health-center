'use client';

import { ChevronLeft } from "lucide-react"
import { useRouter } from "next/navigation"

export default function BackButton({className} : {className?: string}) {
    const router = useRouter();

    return (
        <div className={`flex flex-row items-center select-none ${className}`} onClick={() => router.back()}>
            <ChevronLeft className="items-center" />
            <h1 className="relative translate-y-[1px] flex items-center justify-center h-full text-lg">
                Back
            </h1>
        </div>
    )
}