"use client";

import { useState, useEffect } from "react";
import { useVoteStats } from "@/hooks/useVoteStats";
import { useVoterId } from "@/hooks/useVoterId";
import { useVoteCheck } from "@/hooks/useVoteCheck";
import {
    SupportRatePieChart,
    SupportRateBarChart,
} from "@/components/charts/SupportRateCharts";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { VoteModal } from "@/components/vote/VoteModal";
import { VoteHistoryList } from "@/components/vote/VoteHistory";
import { AgeGroup } from "@/types/vote";

export default function HomePage() {
    const [selectedAgeGroup, setSelectedAgeGroup] = useState<string>("");
    const [ageGroups, setAgeGroups] = useState<AgeGroup[]>([]);
    const [isVoteModalOpen, setIsVoteModalOpen] = useState(false);

    const { data, isLoading, refetch } = useVoteStats(
        selectedAgeGroup || undefined
    );
    const voterId = useVoterId();
    const {
        hasVotedToday,
        todayVote,
        refetch: refetchVoteCheck,
    } = useVoteCheck(voterId);

    useEffect(() => {
        // 年齢層マスタを取得
        fetch("/api/age-groups")
            .then((res) => res.json())
            .then((data) => setAgeGroups(data))
            .catch(console.error);
    }, []);

    const handleVoteComplete = () => {
        setIsVoteModalOpen(false);
        refetch();
        refetchVoteCheck();
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="text-center">
                        <h1 className="text-3xl sm:text-4xl font-bold mb-4">
                            政党支持率リアルタイム
                        </h1>
                        <p className="text-blue-100 text-lg mb-8">
                            今の日本の政党支持率をリアルタイムで確認
                        </p>

                        {/* 投票ボタン */}
                        {hasVotedToday ? (
                            <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur px-6 py-3 rounded-xl">
                                <svg
                                    className="w-5 h-5 text-green-300"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                >
                                    <path
                                        fillRule="evenodd"
                                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                        clipRule="evenodd"
                                    />
                                </svg>
                                <span>
                                    本日投票済み：
                                    <strong>{todayVote?.partyName}</strong>
                                </span>
                            </div>
                        ) : (
                            <Button
                                onClick={() => setIsVoteModalOpen(true)}
                                size="lg"
                                className="bg-white text-blue-600 hover:bg-blue-50 shadow-xl"
                            >
                                <svg
                                    className="w-5 h-5 mr-2"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                                投票する（1日1回）
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Summary */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <Card className="text-center">
                        <div className="text-3xl font-bold text-blue-600">
                            {isLoading ? "-" : data?.total.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-600">総投票数</div>
                    </Card>
                    <Card className="text-center">
                        <div className="text-3xl font-bold text-green-600">
                            {isLoading
                                ? "-"
                                : data?.todayTotal.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-600">
                            本日の投票数
                        </div>
                    </Card>
                </div>

                {/* Age Group Filter */}
                <Card className="mb-8">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-gray-700 mr-2">
                            年齢層で絞り込み:
                        </span>
                        <button
                            onClick={() => setSelectedAgeGroup("")}
                            className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                                selectedAgeGroup === ""
                                    ? "bg-blue-600 text-white"
                                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                            }`}
                        >
                            全体
                        </button>
                        {ageGroups.map((ag) => (
                            <button
                                key={ag.id}
                                onClick={() => setSelectedAgeGroup(ag.id)}
                                className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                                    selectedAgeGroup === ag.id
                                        ? "bg-blue-600 text-white"
                                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                }`}
                            >
                                {ag.label}
                            </button>
                        ))}
                    </div>
                </Card>

                {/* Charts */}
                <div className="grid lg:grid-cols-2 gap-8 mb-8">
                    <Card variant="elevated">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">
                            支持率（円グラフ）
                        </h2>
                        {isLoading ? (
                            <div className="h-80 flex items-center justify-center">
                                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
                            </div>
                        ) : (
                            <SupportRatePieChart
                                stats={data?.stats || []}
                                total={data?.total || 0}
                            />
                        )}
                    </Card>

                    <Card variant="elevated">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">
                            支持率（棒グラフ）
                        </h2>
                        {isLoading ? (
                            <div className="h-80 flex items-center justify-center">
                                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
                            </div>
                        ) : (
                            <SupportRateBarChart
                                stats={data?.stats || []}
                                total={data?.total || 0}
                            />
                        )}
                    </Card>
                </div>

                {/* Ranking List */}
                <Card variant="elevated">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">
                        支持率ランキング
                        {selectedAgeGroup && (
                            <span className="ml-2 text-sm font-normal text-gray-500">
                                （
                                {
                                    ageGroups.find(
                                        (ag) => ag.id === selectedAgeGroup
                                    )?.label
                                }
                                ）
                            </span>
                        )}
                    </h2>
                    {isLoading ? (
                        <div className="flex justify-center py-8">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {data?.stats.map((stat, index) => (
                                <div
                                    key={stat.partyId}
                                    className="relative overflow-hidden rounded-xl border border-gray-100"
                                >
                                    {/* Progress bar background */}
                                    <div
                                        className="absolute inset-0 opacity-20 transition-all duration-500"
                                        style={{
                                            backgroundColor: stat.party.color,
                                            width: `${stat.percentage}%`,
                                        }}
                                    />

                                    {/* Content */}
                                    <div className="relative p-4 flex items-center">
                                        <div
                                            className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm mr-4"
                                            style={{
                                                backgroundColor:
                                                    stat.party.color,
                                            }}
                                        >
                                            {index + 1}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-gray-900">
                                                {stat.party.name}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {stat.count.toLocaleString()}票
                                            </div>
                                        </div>

                                        <div
                                            className="text-2xl font-bold"
                                            style={{ color: stat.party.color }}
                                        >
                                            {stat.percentage}%
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>

                {/* Vote History */}
                <div className="mt-8">
                    <VoteHistoryList />
                </div>
            </div>

            {/* Vote Modal */}
            <VoteModal
                isOpen={isVoteModalOpen}
                onClose={() => setIsVoteModalOpen(false)}
                onComplete={handleVoteComplete}
            />
        </div>
    );
}
