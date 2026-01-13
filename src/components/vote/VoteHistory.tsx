"use client";

import { useState, useEffect } from "react";
import { VoteHistory } from "@/types/vote";
import { Card } from "@/components/ui/Card";

export function VoteHistoryList() {
    const [history, setHistory] = useState<VoteHistory[]>([]);
    const [isExpanded, setIsExpanded] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem("vote-pulse-history");
        if (stored) {
            setHistory(JSON.parse(stored));
        }
    }, []);

    if (history.length === 0) {
        return null;
    }

    const displayHistory = isExpanded ? history : history.slice(0, 5);

    return (
        <Card variant="elevated">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">
                    あなたの投票履歴
                </h2>
                <span className="text-sm text-gray-500">
                    {history.length}件の投票
                </span>
            </div>

            <div className="space-y-2">
                {displayHistory.map((vote, index) => (
                    <div
                        key={`${vote.date}-${index}`}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                        <div className="flex items-center space-x-3">
                            <div className="text-sm text-gray-500">
                                {formatDate(vote.date)}
                            </div>
                            <div className="font-medium text-gray-900">
                                {vote.partyName}
                            </div>
                        </div>
                        <div className="text-sm text-gray-500">
                            {vote.ageGroupLabel}
                        </div>
                    </div>
                ))}
            </div>

            {history.length > 5 && (
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="w-full mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                    {isExpanded
                        ? "閉じる"
                        : `さらに${history.length - 5}件を表示`}
                </button>
            )}
        </Card>
    );
}

function formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (dateStr === today.toISOString().split("T")[0]) {
        return "今日";
    } else if (dateStr === yesterday.toISOString().split("T")[0]) {
        return "昨日";
    } else {
        return `${date.getMonth() + 1}/${date.getDate()}`;
    }
}
