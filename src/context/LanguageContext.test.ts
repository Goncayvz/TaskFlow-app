import { describe, expect, it } from "vitest"
import { localizeBilingualText } from "./LanguageContext"

describe("localizeBilingualText", () => {
  it("selects the matching language from bilingual labels", () => {
    const text = "İlk Adım (First Step)"

    expect(localizeBilingualText(text, "tr")).toBe("İlk Adım")
    expect(localizeBilingualText(text, "en")).toBe("First Step")
  })

  it("leaves labels without a translation pair unchanged", () => {
    expect(localizeBilingualText("Pomodoro", "en")).toBe("Pomodoro")
  })
})
