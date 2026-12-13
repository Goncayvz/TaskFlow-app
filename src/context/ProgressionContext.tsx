
import {
    createContext,
    useCallback,
    useContext,
    useRef,
    useState,
    type ReactNode,
} from "react";

import { calculatePomodoroXp, calculateLevel } from "../utils/progressionHelpers";

const STORAGE_KEY = "taskflow-progression";

interface ProgressionData {
    totalEarnedXp: number;
    availableXp: number;
    rewardedSessionIds: string[];
}

interface ProgressionContextType extends ProgressionData {
    level: number;
    earnPomodoroXp: (sessionId: string, minutes: number) => number;
    spendXp: (amount: number) => boolean;
}

const defaultProgression: ProgressionData = {
    totalEarnedXp: 0,
    availableXp: 0,
    rewardedSessionIds: [],
};

const ProgressionContext = createContext<ProgressionContextType | undefined>(
    undefined
);

function loadProgression(): ProgressionData {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (!savedData) {
            return defaultProgression;
        }

        const parsed: unknown = JSON.parse(savedData);

        if (
            typeof parsed !== "object" ||
            parsed === null ||
            !("totalEarnedXp" in parsed) ||
            !("availableXp" in parsed) ||
            !("rewardedSessionIds" in parsed)
        ) {
            return defaultProgression;
        }

        const data = parsed as ProgressionData;

        if (
            !Number.isFinite(data.totalEarnedXp) ||
            data.totalEarnedXp < 0 ||
            !Number.isFinite(data.availableXp) ||
            data.availableXp < 0 ||
            !Array.isArray(data.rewardedSessionIds) ||
            !data.rewardedSessionIds.every(
                (id) => typeof id === "string"
            )
        ) {
            return defaultProgression;
        }

        return data;
    } catch {
        return defaultProgression;
    }
}

export function ProgressionProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [progression, setProgression] = useState<ProgressionData>(
        loadProgression
    );

    const progressionRef = useRef(progression);

    const saveProgression = useCallback((data: ProgressionData) => {
        progressionRef.current = data;
        setProgression(data);

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (error) {
            console.error("Progression data could not be saved:", error);
        }
    }, []);

    const earnPomodoroXp = useCallback(
        (sessionId: string, minutes: number): number => {
            const current = progressionRef.current;

            if (
                !sessionId.trim() ||
                current.rewardedSessionIds.includes(sessionId)
            ) {
                return 0;
            }

            const earnedXp = calculatePomodoroXp(minutes);

            if (earnedXp <= 0) {
                return 0;
            }

            const updatedProgression: ProgressionData = {
                totalEarnedXp: current.totalEarnedXp + earnedXp,
                availableXp: current.availableXp + earnedXp,
                rewardedSessionIds: [
                    ...current.rewardedSessionIds,
                    sessionId,
                ],
            };

            saveProgression(updatedProgression);

            return earnedXp;
        },
        [saveProgression]
    );

    const spendXp = useCallback(
        (amount: number): boolean => {
            const current = progressionRef.current;

            if (
                !Number.isInteger(amount) ||
                amount <= 0 ||
                current.availableXp < amount
            ) {
                return false;
            }

            saveProgression({
                ...current,
                availableXp: current.availableXp - amount,
            });

            return true;
        },
        [saveProgression]
    );

    const value: ProgressionContextType = {
        ...progression,
        level: calculateLevel(progression.totalEarnedXp),
        earnPomodoroXp,
        spendXp,
    };

    return (
        <ProgressionContext.Provider value={value}>
            {children}
        </ProgressionContext.Provider>
    );
}

export function useProgression() {
    const context = useContext(ProgressionContext);

    if (!context) {
        throw new Error(
            "useProgression must be used within a ProgressionProvider"
        );
    }

    return context;
}
