"use client";

import { useState, useEffect, useCallback } from "react";
import { VoteStatsResponse } from "@/types/vote";
import { getSupabase } from "@/lib/supabase";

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

        // Supabase Realtimeでvotesテーブルの変更を監視
        let channel: ReturnType<typeof getSupabase>["channel"] extends (
            name: string
        ) => infer R
            ? R
            : never;

        try {
            const supabase = getSupabase();
            channel = supabase
                .channel("votes-changes")
                .on(
                    "postgres_changes",
                    {
                        event: "INSERT",
                        schema: "public",
                        table: "Vote",
                    },
                    () => {
                        // 新しい投票があったら再取得
                        fetchStats();
                    }
                )
                .subscribe();
        } catch {
            // Supabaseが設定されていない場合はポーリングにフォールバック
            const interval = setInterval(fetchStats, 10000);
            return () => clearInterval(interval);
        }

        return () => {
            if (channel) {
                try {
                    const supabase = getSupabase();
                    supabase.removeChannel(channel);
                } catch {
                    // ignore
                }
            }
        };
    }, [fetchStats]);

    return {
        data,
        isLoading,
        error,
        refetch: fetchStats,
    };
}
