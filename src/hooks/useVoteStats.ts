"use client";

import { useState, useEffect, useCallback } from "react";
import { VoteStatsResponse } from "@/types/vote";
import { getSocket } from "@/lib/socket";

export function useVoteStats(ageGroupId?: string) {
    const [data, setData] = useState<VoteStatsResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchStats = useCallback(async () => {
        try {
            const params = ageGroupId ? `?ageGroupId=${ageGroupId}` : "";
            const response = await fetch(`/api/votes/stats${params}`);
            if (!response.ok) {
                throw new Error("Failed to fetch stats");
            }
            const result = await response.json();
            setData(result);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "エラーが発生しました"
            );
        } finally {
            setIsLoading(false);
        }
    }, [ageGroupId]);

    useEffect(() => {
        fetchStats();

        // Socket.ioでリアルタイム更新を受信
        const socket = getSocket();

        socket.on("vote-update", () => {
            fetchStats();
        });

        return () => {
            socket.off("vote-update");
        };
    }, [fetchStats]);

    return {
        data,
        isLoading,
        error,
        refetch: fetchStats,
    };
}
