"use client";

import { useState, useEffect, useCallback } from "react";

interface TodayVote {
    partyId: string;
    partyName: string;
    ageGroupId: string;
    ageGroupLabel: string;
}

export function useVoteCheck(voterId: string | null) {
    const [hasVotedToday, setHasVotedToday] = useState(false);
    const [todayVote, setTodayVote] = useState<TodayVote | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const checkVote = useCallback(async () => {
        if (!voterId) return;

        try {
            const response = await fetch(
                `/api/votes/check?voterId=${voterId}`
            );
            if (response.ok) {
                const data = await response.json();
                setHasVotedToday(data.hasVotedToday);
                setTodayVote(data.todayVote);
            }
        } catch (error) {
            console.error("Failed to check vote status:", error);
        } finally {
            setIsLoading(false);
        }
    }, [voterId]);

    useEffect(() => {
        if (voterId) {
            checkVote();
        }
    }, [voterId, checkVote]);

    return {
        hasVotedToday,
        todayVote,
        isLoading,
        refetch: checkVote,
    };
}
