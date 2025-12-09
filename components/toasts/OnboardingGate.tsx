"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { OnboardingToast } from "./OnboardingToast";
import { useEffect, useCallback } from "react";

export interface OnboardingGateProps {
    onboarding_status: 'not_started' | 'completed' | 'skipped' | null
}

export function OnboardingGate({ onboarding_status }: OnboardingGateProps) {
    const [toastId, setToastId] = useState<string | number | null>(null);
    const router = useRouter();

    const handleSkip = useCallback(() => {
        setToastId((currentId) => {
            if (currentId) {
                toast.dismiss(currentId);
            }
            return null;
        });
        router.refresh();
    }, [router]);

    const handleComplete = useCallback(() => {
        setToastId((currentId) => {
            if (currentId) {
                toast.dismiss(currentId);
            }
            return null;
        });
        router.push('/onboarding');
    }, [router]);

    useEffect(() => {
        // Only create toast if conditions are met
        if (!toastId && (onboarding_status === 'not_started' || onboarding_status === 'skipped')) {
            const id = toast.custom((t) => (
                <OnboardingToast
                    id={t}
                    onMaybeLater={handleSkip}
                    onCompleteNow={handleComplete}
                />
            ), {
                duration: Infinity,
            });
            setToastId(id);
        }
        
        // Cleanup: dismiss toast when component unmounts
        return () => {
            setToastId((currentId) => {
                if (currentId) {
                    toast.dismiss(currentId);
                }
                return null;
            });
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [onboarding_status, handleSkip, handleComplete]);
    return null;
}