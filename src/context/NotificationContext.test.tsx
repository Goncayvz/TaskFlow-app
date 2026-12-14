import { describe, expect, it, vi } from "vitest"
import type { Notification } from "../data/types"
import { clearNotificationsList, createNotification, removeNotificationById } from "./NotificationContext"

describe("notification helpers", () => {
  it("creates a notification with defaults", () => {
    const notification = createNotification("Kaydedildi")

    expect(notification).toMatchObject({
      message: "Kaydedildi",
      type: "info"
    })
    expect(typeof notification.id).toBe("number")
  })

  it("creates unique IDs for notifications added during the same millisecond", () => {
    const nowSpy = vi.spyOn(Date, "now").mockReturnValue(500)

    try {
      const first = createNotification("İlk bildirim")
      const second = createNotification("İkinci bildirim")

      expect(second.id).toBe(first.id + 1)
    } finally {
      nowSpy.mockRestore()
    }
  })

  it("removes a notification by id without mutating the original list", () => {
    const notifications: Notification[] = [
      { id: 1, message: "A", type: "info" },
      { id: 2, message: "B", type: "success" }
    ]

    expect(removeNotificationById(notifications, 1)).toEqual([{ id: 2, message: "B", type: "success" }])
    expect(notifications).toHaveLength(2)
  })

  it("clears notifications and keeps an empty list stable", () => {
    const empty: Notification[] = []

    expect(clearNotificationsList([{ id: 1, message: "A", type: "info" }])).toEqual([])
    expect(clearNotificationsList(empty)).toBe(empty)
  })
})


