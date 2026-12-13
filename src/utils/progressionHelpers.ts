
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

/**
 * Toplam kazanılmış XP'ye göre Level hesaplar.
 * Her 100 XP'de bir Level yükselir.
 */
export function calculateLevel(totalEarnedXp: number): number {
    if (!Number.isFinite(totalEarnedXp) || totalEarnedXp < 0) {
        return 1;
    }

    return Math.floor(totalEarnedXp / 100) + 1;
}

/**
 * Bir sonraki Level için gereken XP miktarını hesaplar.
 */
export function calculateXpToNextLevel(totalEarnedXp: number): number {
    if (!Number.isFinite(totalEarnedXp) || totalEarnedXp < 0) {
        return 100;
    }

    const currentLevelXp = (calculateLevel(totalEarnedXp) - 1) * 100;

    return currentLevelXp + 100 - totalEarnedXp;
}

/**
 * Mevcut Level içindeki ilerleme yüzdesini hesaplar.
 */
export function calculateLevelProgress(totalEarnedXp: number): number {
    if (!Number.isFinite(totalEarnedXp) || totalEarnedXp < 0) {
        return 0;
    }

    return totalEarnedXp % 100;
}
