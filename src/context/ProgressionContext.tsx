
import {
    createContext,
    useCallback,
    useContext,
    useRef,
    useState,
    type ReactNode,
} from "react";

import { calculatePomodoroXp } from "../utils/progressionHelpers";
import {
    activateStoreItemInProgression,
    deactivateStoreItemInProgression,
    isProgressionStoreItemActive,
    isProgressionStoreItemOwned,
    loadProgression,
    persistProgressionBeforeCommit,
    purchaseStoreItemInProgression,
    type ProgressionData,
} from "../utils/progressionStore";

interface ProgressionContextType extends ProgressionData {
    earnPomodoroXp: (sessionId: string, minutes: number) => number;
    spendXp: (amount: number) => boolean;
    purchaseStoreItem: (itemId: string) => boolean;
    activateStoreItem: (itemId: string) => boolean;
    deactivateStoreItem: (itemId: string) => boolean;
    isStoreItemOwned: (itemId: string) => boolean;
    isStoreItemActive: (itemId: string) => boolean;
}

const ProgressionContext = createContext<ProgressionContextType | undefined>(
    undefined
);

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
        return persistProgressionBeforeCommit(data, (persistedData) => {
            progressionRef.current = persistedData;
            setProgression(persistedData);
        });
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
                ...current,
                totalEarnedXp: current.totalEarnedXp + earnedXp,
                availableXp: current.availableXp + earnedXp,
                rewardedSessionIds: [
                    ...current.rewardedSessionIds,
                    sessionId,
                ],
            };

            return saveProgression(updatedProgression) ? earnedXp : 0;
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

            return saveProgression({
                ...current,
                availableXp: current.availableXp - amount,
            });
        },
        [saveProgression]
    );

    const purchaseStoreItem = useCallback(
        (itemId: string): boolean => {
            const updatedProgression = purchaseStoreItemInProgression(
                progressionRef.current,
                itemId
            );

            return updatedProgression
                ? saveProgression(updatedProgression)
                : false;
        },
        [saveProgression]
    );

    const activateStoreItem = useCallback(
        (itemId: string): boolean => {
            const current = progressionRef.current;
            const updatedProgression = activateStoreItemInProgression(
                current,
                itemId
            );

            if (!updatedProgression) return false;
            if (updatedProgression === current) return true;

            return saveProgression(updatedProgression);
        },
        [saveProgression]
    );

    const deactivateStoreItem = useCallback(
        (itemId: string): boolean => {
            const current = progressionRef.current;
            const updatedProgression = deactivateStoreItemInProgression(current, itemId);
            if (!updatedProgression) return false;
            if (updatedProgression === current) return true;
            return saveProgression(updatedProgression);
        },
        [saveProgression]
    );

    const isStoreItemOwned = useCallback(
        (itemId: string): boolean =>
            isProgressionStoreItemOwned(progressionRef.current, itemId),
        []
    );

    const isStoreItemActive = useCallback(
        (itemId: string): boolean =>
            isProgressionStoreItemActive(progressionRef.current, itemId),
        []
    );

    const value: ProgressionContextType = {
        ...progression,
        earnPomodoroXp,
        spendXp,
        purchaseStoreItem,
        activateStoreItem,
        deactivateStoreItem,
        isStoreItemOwned,
        isStoreItemActive,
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
