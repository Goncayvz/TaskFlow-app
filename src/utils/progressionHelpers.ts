
/**
 * Tamamlanan çalışma Pomodoro'sundan kazanılacak XP.
 * 1 dakika = 1 XP.
 */
export function calculatePomodoroXp(minutes: number): number {
    if (!Number.isFinite(minutes) || minutes <= 0) {
        return 0;
    }

    return Math.floor(minutes);
}
