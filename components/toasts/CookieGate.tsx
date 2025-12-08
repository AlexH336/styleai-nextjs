'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { acceptCookieConsent, declineCookieConsent } from '@/lib/actions'
import { CookieToast } from './CookieToast'

export interface CookieGateProps {
    cookie_status: 'accepted' | 'rejected' | null
}

export function CookieGate({ cookie_status }: CookieGateProps) {
    const[toastId, setToastId] = useState<string | number | null>(null);
    const router = useRouter();
    const handleAccept = useCallback(async () => {
        const result = await acceptCookieConsent();
        if (result?.success) {
            toast.dismiss(toastId!);
            router.refresh();
        } else if (result.error === "not_authenticated") {
           toast.dismiss(toastId!);
            router.refresh();
        } else {
            toast.error(`Error: ${result?.error}`);
        }
    }, [toastId, router]);
    const handleDecline = useCallback(async () => {
        const result = await declineCookieConsent();
        if (result?.success) {
            if (!toastId) return;
            toast.dismiss(toastId!);
            router.refresh();
        } else if (result.error === "not_authenticated") {
           toast.dismiss(toastId!);
            router.refresh();
        } else {
            toast.error(`Error: ${result?.error}`);
        }
    }, [toastId, router]);
    useEffect(() => {
        if (!toastId && cookie_status === null) {
            const id = toast.custom((t) => (
                <CookieToast
                    id={t}
                    onAccept={handleAccept}
                    onDecline={handleDecline}
                />
            ));
            setToastId(id);
        }
    }, [cookie_status, toastId, handleAccept, handleDecline]);
    return null;
}


