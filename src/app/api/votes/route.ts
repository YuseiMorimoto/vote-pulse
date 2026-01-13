import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Server as SocketIOServer } from "socket.io";

// POST: 投票を送信
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { partyId, ageGroupId, voterId } = body;

        if (!partyId || !ageGroupId || !voterId) {
            return NextResponse.json(
                { error: "partyId, ageGroupId, voterId are required" },
                { status: 400 }
            );
        }

        // 今日の日付（YYYY-MM-DD）
        const today = new Date().toISOString().split("T")[0];

        // 政党が存在するか確認
        const party = await prisma.party.findUnique({
            where: { id: partyId },
        });
        if (!party) {
            return NextResponse.json(
                { error: "Invalid party" },
                { status: 400 }
            );
        }

        // 年齢層が存在するか確認
        const ageGroup = await prisma.ageGroup.findUnique({
            where: { id: ageGroupId },
        });
        if (!ageGroup) {
            return NextResponse.json(
                { error: "Invalid age group" },
                { status: 400 }
            );
        }

        // 既に今日投票済みか確認
        const existingVote = await prisma.vote.findUnique({
            where: {
                voterId_voteDate: {
                    voterId,
                    voteDate: today,
                },
            },
        });

        if (existingVote) {
            return NextResponse.json(
                { error: "You have already voted today" },
                { status: 400 }
            );
        }

        // 投票を作成
        const vote = await prisma.vote.create({
            data: {
                partyId,
                ageGroupId,
                voterId,
                voteDate: today,
            },
            include: {
                party: true,
                ageGroup: true,
            },
        });

        // Socket.ioでリアルタイム通知
        const io = (global as typeof globalThis & { io?: SocketIOServer }).io;
        if (io) {
            io.emit("vote-update", { partyId, ageGroupId });
        }

        return NextResponse.json({
            message: "Vote submitted successfully",
            vote: {
                date: vote.voteDate,
                partyId: vote.partyId,
                partyName: vote.party.name,
                ageGroupId: vote.ageGroupId,
                ageGroupLabel: vote.ageGroup.label,
            },
        });
    } catch (error) {
        console.error("Error submitting vote:", error);
        return NextResponse.json(
            { error: "Failed to submit vote" },
            { status: 500 }
        );
    }
}
