"use client";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend,
} from "recharts";
import { VoteStats } from "@/types/vote";

interface SupportRateChartsProps {
    stats: VoteStats[];
    total: number;
}

export function SupportRatePieChart({ stats, total }: SupportRateChartsProps) {
    const pieData = stats
        .filter((s) => s.count > 0)
        .map((s) => ({
            name: s.party.shortName,
            value: s.count,
            percentage: s.percentage,
            fill: s.party.color,
        }));

    const CustomTooltip = ({
        active,
        payload,
    }: {
        active?: boolean;
        payload?: Array<{
            payload: { name: string; value: number; percentage: number };
        }>;
    }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                    <p className="font-bold text-gray-900">{data.name}</p>
                    <p className="text-sm text-gray-600">
                        {data.value.toLocaleString()}票 ({data.percentage}%)
                    </p>
                </div>
            );
        }
        return null;
    };

    if (total === 0) {
        return (
            <div className="h-80 flex items-center justify-center text-gray-400">
                <div className="text-center">
                    <p className="text-lg">まだ投票がありません</p>
                    <p className="text-sm">最初の投票者になりましょう！</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        label={({
                            name,
                            percent,
                        }: {
                            name?: string;
                            percent?: number;
                        }) =>
                            percent && percent > 0.03
                                ? `${name} ${Math.round(percent * 100)}%`
                                : ""
                        }
                        labelLine={false}
                    >
                        {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                        formatter={(value) => (
                            <span className="text-sm text-gray-700">
                                {value}
                            </span>
                        )}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}

export function SupportRateBarChart({ stats, total }: SupportRateChartsProps) {
    const barData = stats.map((s) => ({
        name: s.party.shortName,
        fullName: s.party.name,
        votes: s.count,
        percentage: s.percentage,
        fill: s.party.color,
    }));

    const CustomTooltip = ({
        active,
        payload,
    }: {
        active?: boolean;
        payload?: Array<{
            payload: {
                fullName: string;
                votes: number;
                percentage: number;
            };
        }>;
    }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                    <p className="font-bold text-gray-900">{data.fullName}</p>
                    <p className="text-sm text-gray-600">
                        {data.votes.toLocaleString()}票 ({data.percentage}%)
                    </p>
                </div>
            );
        }
        return null;
    };

    if (total === 0) {
        return (
            <div className="h-80 flex items-center justify-center text-gray-400">
                <div className="text-center">
                    <p className="text-lg">まだ投票がありません</p>
                    <p className="text-sm">最初の投票者になりましょう！</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={barData}
                    layout="vertical"
                    margin={{ left: 10, right: 30 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                        type="number"
                        stroke="#9ca3af"
                        fontSize={12}
                        tickFormatter={(value) => `${value}%`}
                        domain={[0, "auto"]}
                    />
                    <YAxis
                        type="category"
                        dataKey="name"
                        stroke="#9ca3af"
                        fontSize={12}
                        width={50}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="percentage" radius={[0, 4, 4, 0]}>
                        {barData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
