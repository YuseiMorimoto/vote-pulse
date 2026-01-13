export interface Party {
    id: string;
    name: string;
    shortName: string;
    color: string;
    order: number;
}

export interface AgeGroup {
    id: string;
    label: string;
    minAge: number;
    maxAge: number;
    order: number;
}

export interface VoteStats {
    partyId: string;
    party: Party;
    count: number;
    percentage: number;
}

export interface VoteStatsResponse {
    total: number;
    todayTotal: number;
    stats: VoteStats[];
    byAgeGroup?: Record<string, VoteStats[]>;
}

export interface VoteHistory {
    date: string;
    partyId: string;
    partyName: string;
    ageGroupId: string;
    ageGroupLabel: string;
}
