'use client';
import { getProfile } from "@/lib/utils/ProfileCache";
import { Suspense, use, useEffect, useState } from "react";


export function UserName({ profilePromise }: { profilePromise: Promise<string | undefined>}) {
    return (
        <p className="text-sm">{use(profilePromise)}</p>
    )
}

export default function UserCard() {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    if (!mounted) return <div className="h-9 w-36 animate-pulse rounded-lg bg-gray-200" />

    const profilePromise = getProfile();
    return (
        <div className="flex flex-row">
            <div>
                {/* Name Container */}
                <Suspense fallback={<div className="h-9 w-36 animate-pulse rounded-lg bg-gray-200" />}>
                    <UserName profilePromise={profilePromise} />
                </Suspense>

            </div>
            <div>
                {/* PFP Container */}
            </div>
        </div>
    )
}