import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// GET: 全政党を取得
export async function GET() {
    try {
        const parties = await prisma.party.findMany({
            orderBy: { order: "asc" },
        });
        return NextResponse.json(parties);
    } catch (error) {
        console.error("Error fetching parties:", error);
        return NextResponse.json(
            { error: "Failed to fetch parties" },
            { status: 500 }
        );
    }
}
