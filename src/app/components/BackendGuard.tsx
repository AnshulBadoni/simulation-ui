"use client";

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export default function BackendGuard({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        const checkBackend = () => {
            const savedUrl = localStorage.getItem('API_BASE_URL');
            
            if (!savedUrl && pathname !== '/setup') {
                router.push('/setup');
            } else {
                setIsChecking(false);
            }
        };

        checkBackend();
    }, [pathname, router]);

    // Show nothing while checking to avoid flicker of the main app
    if (isChecking && pathname !== '/setup') {
        return (
            <div className="min-h-screen bg-[#050505] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            </div>
        );
    }

    return <>{children}</>;
}
