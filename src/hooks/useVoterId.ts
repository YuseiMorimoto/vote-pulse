"use client";

import { useState, useEffect } from "react";
import { nanoid } from "nanoid";

const VOTER_ID_KEY = "vote-pulse-voter-id";

export function useVoterId() {
    const [voterId, setVoterId] = useState<string | null>(null);

    useEffect(() => {
        let id = localStorage.getItem(VOTER_ID_KEY);
        if (!id) {
            id = nanoid();
            localStorage.setItem(VOTER_ID_KEY, id);
        }
        setVoterId(id);
    }, []);

    return voterId;
}
