
import { describe, expect, it } from "vitest";
import { calculatePomodoroXp } from "./progressionHelpers";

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
});
