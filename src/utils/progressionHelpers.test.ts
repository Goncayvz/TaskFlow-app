
import { describe, expect, it } from "vitest";
import {
    calculatePomodoroXp,
    calculateLevel,
    calculateXpToNextLevel,
    calculateLevelProgress,
} from "./progressionHelpers";

describe("progressionHelpers", () => {
    describe("calculatePomodoroXp", () => {
        it("1 dakika için 1 XP vermeli", () => {
            expect(calculatePomodoroXp(1)).toBe(1);
        });

        it("25 dakika için 25 XP vermeli", () => {
            expect(calculatePomodoroXp(25)).toBe(25);
        });

        it("50 dakika için 50 XP vermeli", () => {
            expect(calculatePomodoroXp(50)).toBe(50);
        });

        it("geçersiz sürelerde 0 XP vermeli", () => {
            expect(calculatePomodoroXp(0)).toBe(0);
            expect(calculatePomodoroXp(-5)).toBe(0);
            expect(calculatePomodoroXp(Number.NaN)).toBe(0);
        });
    });

    describe("calculateLevel", () => {
        it("0 XP ile Level 1 olmalı", () => {
            expect(calculateLevel(0)).toBe(1);
        });

        it("100 XP ile Level 2 olmalı", () => {
            expect(calculateLevel(100)).toBe(2);
        });

        it("250 XP ile Level 3 olmalı", () => {
            expect(calculateLevel(250)).toBe(3);
        });
    });

    describe("calculateXpToNextLevel", () => {
        it("0 XP için 100 XP gerekmeli", () => {
            expect(calculateXpToNextLevel(0)).toBe(100);
        });

        it("75 XP için 25 XP gerekmeli", () => {
            expect(calculateXpToNextLevel(75)).toBe(25);
        });

        it("100 XP için sonraki Level'a 100 XP gerekmeli", () => {
            expect(calculateXpToNextLevel(100)).toBe(100);
        });
    });

    describe("calculateLevelProgress", () => {
        it("0 XP'de ilerleme %0 olmalı", () => {
            expect(calculateLevelProgress(0)).toBe(0);
        });

        it("150 XP'de ilerleme %50 olmalı", () => {
            expect(calculateLevelProgress(150)).toBe(50);
        });

        it("200 XP'de ilerleme %0 olmalı", () => {
            expect(calculateLevelProgress(200)).toBe(0);
        });
    });
});
