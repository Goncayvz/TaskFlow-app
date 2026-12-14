import { describe, expect, it } from "vitest"
import {
  getBadgeAwards,
  getNewBadgeAwards,
  normalizeEarnedBadgeIds,
} from "./BadgeContext"

const getAwardIds = (completed: number, total = 0, earned: number[] = []) => getBadgeAwards(completed, total, earned).map((badge) => badge.id)

describe("getBadgeAwards", () => {
  it("awards completion and speed badges for completed tasks", () => {
    expect(getAwardIds(5, 7, [])).toEqual(expect.arrayContaining([1, 2, 6, 7]))
  })

  it("does not award badges that are already earned", () => {
    expect(getAwardIds(5, 7, [1, 2, 6, 7])).not.toEqual(expect.arrayContaining([1, 2, 6, 7]))
  })

  it("only returns badges once when a StrictMode effect check is replayed", () => {
    const earnedBadgeIds = new Set<number>()

    const firstCheck = getNewBadgeAwards(1, 2, earnedBadgeIds)
    const strictModeReplay = getNewBadgeAwards(1, 2, earnedBadgeIds)

    expect(getAwardIds(1, 2, [])).toEqual([1])
    expect(firstCheck.map((badge) => badge.id)).toEqual([1])
    expect(strictModeReplay).toEqual([])
    expect([...earnedBadgeIds]).toEqual([1])
  })

  it("deduplicates previously stored badge IDs without changing their format", () => {
    expect(normalizeEarnedBadgeIds([1, 1, 2, "3", null])).toEqual([1, 2])
  })

  it("awards perfect and creator badges when thresholds match", () => {
    expect(getAwardIds(10, 10, [])).toEqual(expect.arrayContaining([12, 14]))
  })
})

