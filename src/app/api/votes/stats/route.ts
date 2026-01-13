import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// GET: 投票統計を取得
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const ageGroupId = searchParams.get("ageGroupId");

        // 今日の日付
        const today = new Date().toISOString().split("T")[0];

        // 全政党を取得
        const parties = await prisma.party.findMany({
            orderBy: { order: "asc" },
        });

        // 投票数を集計（年齢層フィルターあり/なし）
        const whereClause = ageGroupId ? { ageGroupId } : {};

        // 総投票数
        const total = await prisma.vote.count({ where: whereClause });

        // 本日の投票数
        const todayTotal = await prisma.vote.count({
            where: { ...whereClause, voteDate: today },
        });

        // 政党別の投票数
        const voteCounts = await prisma.vote.groupBy({
            by: ["partyId"],
            where: whereClause,
            _count: { partyId: true },
        });

        // 結果を整形
        const stats = parties.map((party) => {
            const voteData = voteCounts.find((v) => v.partyId === party.id);
            const count = voteData?._count.partyId || 0;
            return {
                partyId: party.id,
                party,
                count,
                percentage: total > 0 ? Math.round((count / total) * 1000) / 10 : 0,
            };
        });

        // 投票数順にソート
        stats.sort((a, b) => b.count - a.count);

        // 年齢層別の集計も取得（フィルターなしの場合）
        let byAgeGroup: Record<string, typeof stats> | undefined;

        if (!ageGroupId) {
            const ageGroups = await prisma.ageGroup.findMany({
                orderBy: { order: "asc" },
            });

            byAgeGroup = {};

            for (const ag of ageGroups) {
                const agTotal = await prisma.vote.count({
                    where: { ageGroupId: ag.id },
                });

                const agVoteCounts = await prisma.vote.groupBy({
                    by: ["partyId"],
                    where: { ageGroupId: ag.id },
                    _count: { partyId: true },
                });

                byAgeGroup[ag.id] = parties.map((party) => {
                    const voteData = agVoteCounts.find(
                        (v) => v.partyId === party.id
                    );
                    const count = voteData?._count.partyId || 0;
                    return {
                        partyId: party.id,
                        party,
                        count,
                        percentage:
                            agTotal > 0
                                ? Math.round((count / agTotal) * 1000) / 10
                                : 0,
                    };
                });
            }
        }

        return NextResponse.json({
            total,
            todayTotal,
            stats,
            byAgeGroup,
        });
    } catch (error) {
        console.error("Error fetching vote stats:", error);
        return NextResponse.json(
            { error: "Failed to fetch vote stats" },
            { status: 500 }
        );
    }
}
