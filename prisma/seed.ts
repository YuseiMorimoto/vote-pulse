import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    // 政党マスタデータ
    const parties = [
        {
            id: "jimin",
            name: "自由民主党",
            shortName: "自民",
            color: "#e74c3c",
            order: 1,
        },
        {
            id: "rikken",
            name: "立憲民主党",
            shortName: "立憲",
            color: "#3498db",
            order: 2,
        },
        {
            id: "ishin",
            name: "日本維新の会",
            shortName: "維新",
            color: "#2ecc71",
            order: 3,
        },
        {
            id: "komei",
            name: "公明党",
            shortName: "公明",
            color: "#f39c12",
            order: 4,
        },
        {
            id: "kyosan",
            name: "日本共産党",
            shortName: "共産",
            color: "#9b59b6",
            order: 5,
        },
        {
            id: "kokumin",
            name: "国民民主党",
            shortName: "国民",
            color: "#1abc9c",
            order: 6,
        },
        {
            id: "reiwa",
            name: "れいわ新選組",
            shortName: "れいわ",
            color: "#e91e63",
            order: 7,
        },
        {
            id: "shamin",
            name: "社会民主党",
            shortName: "社民",
            color: "#ff9800",
            order: 8,
        },
        {
            id: "sansei",
            name: "参政党",
            shortName: "参政",
            color: "#795548",
            order: 9,
        },
        {
            id: "other",
            name: "その他・無所属",
            shortName: "その他",
            color: "#607d8b",
            order: 10,
        },
        {
            id: "none",
            name: "支持政党なし",
            shortName: "なし",
            color: "#9e9e9e",
            order: 11,
        },
    ];

    // 年齢層マスタデータ
    const ageGroups = [
        { id: "10s", label: "10代", minAge: 10, maxAge: 19, order: 1 },
        { id: "20s", label: "20代", minAge: 20, maxAge: 29, order: 2 },
        { id: "30s", label: "30代", minAge: 30, maxAge: 39, order: 3 },
        { id: "40s", label: "40代", minAge: 40, maxAge: 49, order: 4 },
        { id: "50s", label: "50代", minAge: 50, maxAge: 59, order: 5 },
        { id: "60s", label: "60代以上", minAge: 60, maxAge: 999, order: 6 },
    ];

    console.log("Seeding parties...");
    for (const party of parties) {
        await prisma.party.upsert({
            where: { id: party.id },
            update: {
                name: party.name,
                shortName: party.shortName,
                color: party.color,
                order: party.order,
            },
            create: party,
        });
    }

    console.log("Seeding age groups...");
    for (const ageGroup of ageGroups) {
        await prisma.ageGroup.upsert({
            where: { id: ageGroup.id },
            update: {
                label: ageGroup.label,
                minAge: ageGroup.minAge,
                maxAge: ageGroup.maxAge,
                order: ageGroup.order,
            },
            create: ageGroup,
        });
    }

    console.log("Seeding completed!");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
