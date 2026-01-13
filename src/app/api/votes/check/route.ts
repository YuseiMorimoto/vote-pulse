import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// GET: 今日投票済みか確認
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const voterId = searchParams.get("voterId");

        if (!voterId) {
            return NextResponse.json(
                { error: "voterId is required" },
                { status: 400 }
            );
        }

        const today = new Date().toISOString().split("T")[0];

        const existingVote = await prisma.vote.findUnique({
            where: {
                voterId_voteDate: {
                    voterId,
                    voteDate: today,
                },
            },
            include: {
                party: true,
                ageGroup: true,
            },
        });

        return NextResponse.json({
            hasVotedToday: !!existingVote,
            todayVote: existingVote
                ? {
                      partyId: existingVote.partyId,
                      partyName: existingVote.party.name,
                      ageGroupId: existingVote.ageGroupId,
                      ageGroupLabel: existingVote.ageGroup.label,
                  }
                : null,
        });
    } catch (error) {
        console.error("Error checking vote:", error);
        return NextResponse.json(
            { error: "Failed to check vote status" },
            { status: 500 }
        );
    }
}
