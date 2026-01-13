import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// GET: 全年齢層を取得
export async function GET() {
    try {
        const ageGroups = await prisma.ageGroup.findMany({
            orderBy: { order: "asc" },
        });
        return NextResponse.json(ageGroups);
    } catch (error) {
        console.error("Error fetching age groups:", error);
        return NextResponse.json(
            { error: "Failed to fetch age groups" },
            { status: 500 }
        );
    }
}
