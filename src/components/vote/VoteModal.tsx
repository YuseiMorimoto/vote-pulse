"use client";

import { useState, useEffect } from "react";
import { useVoterId } from "@/hooks/useVoterId";
import { Party, AgeGroup } from "@/types/vote";

interface VoteModalProps {
    isOpen: boolean;
    onClose: () => void;
    onComplete: () => void;
}

type Step = "age" | "party" | "complete";

export function VoteModal({ isOpen, onClose, onComplete }: VoteModalProps) {
    const [step, setStep] = useState<Step>("age");
    const [selectedAgeGroup, setSelectedAgeGroup] = useState<string | null>(
        null
    );
    const [ageGroups, setAgeGroups] = useState<AgeGroup[]>([]);
    const [parties, setParties] = useState<Party[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [votedParty, setVotedParty] = useState<Party | null>(null);

    const voterId = useVoterId();

    useEffect(() => {
        if (isOpen) {
            // マスタデータを取得
            Promise.all([
                fetch("/api/age-groups").then((res) => res.json()),
                fetch("/api/parties").then((res) => res.json()),
            ])
                .then(([ageData, partyData]) => {
                    setAgeGroups(ageData);
                    setParties(partyData);
                })
                .catch(console.error);

            // 状態をリセット
            setStep("age");
            setSelectedAgeGroup(null);
            setError(null);
            setVotedParty(null);
        }
    }, [isOpen]);

    const handleAgeSelect = (ageGroupId: string) => {
        setSelectedAgeGroup(ageGroupId);
        setStep("party");
    };

    const handlePartySelect = async (party: Party) => {
        if (!voterId || !selectedAgeGroup) return;

        setIsSubmitting(true);
        setError(null);

        try {
            const response = await fetch("/api/votes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    partyId: party.id,
                    ageGroupId: selectedAgeGroup,
                    voterId,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "投票に失敗しました");
            }

            setVotedParty(party);
            setStep("complete");

            // 投票履歴をlocalStorageに保存
            saveVoteHistory(party, selectedAgeGroup);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "エラーが発生しました"
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const saveVoteHistory = (party: Party, ageGroupId: string) => {
        const history = JSON.parse(
            localStorage.getItem("vote-pulse-history") || "[]"
        );
        const ageGroup = ageGroups.find((ag) => ag.id === ageGroupId);

        history.unshift({
            date: new Date().toISOString().split("T")[0],
            partyId: party.id,
            partyName: party.name,
            ageGroupId: ageGroupId,
            ageGroupLabel: ageGroup?.label || "",
        });

        // 最新100件まで保持
        localStorage.setItem(
            "vote-pulse-history",
            JSON.stringify(history.slice(0, 100))
        );
    };

    const handleComplete = () => {
        onComplete();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="flex min-h-full items-center justify-center p-4">
                <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-6 py-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold">
                                {step === "age" && "Step 1: 年齢層を選択"}
                                {step === "party" && "Step 2: 支持政党を選択"}
                                {step === "complete" && "投票完了！"}
                            </h2>
                            <button
                                onClick={onClose}
                                className="text-white/80 hover:text-white"
                            >
                                <svg
                                    className="w-6 h-6"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>

                        {/* Progress */}
                        <div className="flex items-center mt-4 space-x-2">
                            <div
                                className={`h-1 flex-1 rounded-full ${
                                    step !== "age"
                                        ? "bg-white"
                                        : "bg-white/30"
                                }`}
                            />
                            <div
                                className={`h-1 flex-1 rounded-full ${
                                    step === "complete"
                                        ? "bg-white"
                                        : "bg-white/30"
                                }`}
                            />
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                        {error && (
                            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                                {error}
                            </div>
                        )}

                        {/* Step 1: Age Selection */}
                        {step === "age" && (
                            <div className="grid grid-cols-2 gap-3">
                                {ageGroups.map((ag) => (
                                    <button
                                        key={ag.id}
                                        onClick={() => handleAgeSelect(ag.id)}
                                        className="p-4 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all text-center font-medium text-gray-900"
                                    >
                                        {ag.label}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Step 2: Party Selection */}
                        {step === "party" && (
                            <div className="space-y-2 max-h-96 overflow-y-auto">
                                {isSubmitting ? (
                                    <div className="flex items-center justify-center py-12">
                                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
                                    </div>
                                ) : (
                                    parties.map((party) => (
                                        <button
                                            key={party.id}
                                            onClick={() =>
                                                handlePartySelect(party)
                                            }
                                            className="w-full p-4 border-2 border-gray-200 rounded-xl hover:border-blue-500 transition-all flex items-center space-x-3"
                                            style={{
                                                borderLeftColor: party.color,
                                                borderLeftWidth: "4px",
                                            }}
                                        >
                                            <div
                                                className="w-4 h-4 rounded-full"
                                                style={{
                                                    backgroundColor:
                                                        party.color,
                                                }}
                                            />
                                            <span className="font-medium text-gray-900">
                                                {party.name}
                                            </span>
                                        </button>
                                    ))
                                )}

                                <button
                                    onClick={() => setStep("age")}
                                    className="w-full mt-4 text-sm text-gray-500 hover:text-gray-700"
                                >
                                    ← 年齢層を選び直す
                                </button>
                            </div>
                        )}

                        {/* Step 3: Complete */}
                        {step === "complete" && votedParty && (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg
                                        className="w-8 h-8 text-green-600"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </div>

                                <h3 className="text-xl font-bold text-gray-900 mb-2">
                                    投票ありがとうございます！
                                </h3>

                                <div
                                    className="inline-flex items-center space-x-2 px-4 py-2 rounded-full mb-6"
                                    style={{
                                        backgroundColor: `${votedParty.color}20`,
                                    }}
                                >
                                    <div
                                        className="w-3 h-3 rounded-full"
                                        style={{
                                            backgroundColor: votedParty.color,
                                        }}
                                    />
                                    <span
                                        className="font-medium"
                                        style={{ color: votedParty.color }}
                                    >
                                        {votedParty.name}
                                    </span>
                                </div>

                                <p className="text-gray-600 mb-6">
                                    結果はリアルタイムで反映されます。
                                    <br />
                                    次回は明日また投票できます。
                                </p>

                                <button
                                    onClick={handleComplete}
                                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:from-blue-700 hover:to-indigo-700 transition-all"
                                >
                                    結果を見る
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
