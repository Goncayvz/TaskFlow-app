import { useState } from "react"
import type { ChangeEvent } from "react"
import { Link } from "react-router-dom"
import type { Task } from "../data/types"
import { useBadge } from "../context/BadgeContext"
import { useProgression } from "../context/ProgressionContext"
import { useUser } from "../context/UserContext"
import { localizeBilingualText, useLanguage } from "../context/LanguageContext"
import { STORE_ITEMS } from "../data/storeItems"
import {
  createProfileAvatarImage,
  getProfileCompletion,
  ProfileImageError
} from "../utils/profileImage"
import "../styles/profile.css"

const avatarOptions: string[] = [
  "👤",
  "🧑",
  "🧑‍💻",
  "👩‍💻",
  "🧑‍🎨",
  "🧑‍🚀",
  "🧑‍🔧",
  "🧑‍🏫",
  "🧑‍⚕️",
  "👩‍💼",
  "👩‍🎨",
  "👩‍🏫",
  "👩‍⚕️",
  "🧑‍🎓"
]

type EditableProfileField =
  | "name"
  | "email"
  | "jobTitle"
  | "bio"

function isEditableProfileField(field: string): field is EditableProfileField {
  return field === "name"
    || field === "email"
    || field === "jobTitle"
    || field === "bio"
}

function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) return false

  const task = value as Record<string, unknown>
  return typeof task.id === "number"
    && typeof task.title === "string"
    && typeof task.description === "string"
    && (task.status === "In Progress" || task.status === "Completed" || task.status === "Pending")
    && typeof task.deadline === "string"
}

function isTaskArray(value: unknown): value is Task[] {
  return Array.isArray(value) && value.every((task: unknown) => isTask(task))
}

function Profile() {
  const { user, updateUser } = useUser()
  const { getEarnedBadgesList } = useBadge()
  const { availableXp, totalEarnedXp, activeStoreItems } = useProgression()
  const { language, t } = useLanguage()
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState(user)
  const [photoError, setPhotoError] = useState("")
  const [saveError, setSaveError] = useState("")
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false)

  const savedTasks = localStorage.getItem("tasks")
  let tasks: Task[] = []
  if (savedTasks) {
    try {
      const parsed: unknown = JSON.parse(savedTasks)
      if (isTaskArray(parsed)) tasks = parsed
    } catch {
      tasks = []
    }
  }
  const completedTasks = tasks.filter((task) => task.status === "Completed").length
  const inProgressTasks = tasks.filter((task) => task.status === "In Progress").length
  const earnedBadges = getEarnedBadgesList()
  const showcasedBadges = earnedBadges.slice(0, 3)
  const activeDecorationId = activeStoreItems["profile-decorations"]
  const activeDecoration = STORE_ITEMS.find(
    (item) =>
      item.id === activeDecorationId &&
      item.category === "profile-decorations"
  )

  const completionFields = [
    { key: "name", label: t("Ad", "Name"), value: user.name },
    { key: "email", label: t("E-posta", "Email"), value: user.email },
    { key: "avatar", label: t("Avatar", "Avatar"), value: user.avatar }
  ]
  const { completedFields, totalFields, percentage: profileCompletion } =
    getProfileCompletion(user)
  const incompleteFields = completionFields.filter(
    (field) => field.value.trim().length === 0
  )

  const profileDetails = [
    { label: t("E-posta", "Email"), value: user.email, icon: "✉️" },
    { label: t("Telefon", "Phone"), value: user.phone, icon: "☎️" },
    { label: t("Konum", "Location"), value: user.location, icon: "📍" },
    { label: t("Web sitesi", "Website"), value: user.website, icon: "↗" },
    { label: t("Doğum tarihi", "Birth date"), value: user.birthDate, icon: "🎂" }
  ].filter((detail) => detail.value.trim().length > 0)

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target
    if (!isEditableProfileField(name)) return
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  function handleAvatarSelect(avatar: string) {
    setPhotoError("")
    setFormData((prev) => ({ ...prev, avatar }))
  }

  async function handleAvatarUpload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = event.target.files?.[0]
    input.value = ""
    if (!file) return

    setPhotoError("")
    setIsProcessingPhoto(true)
    try {
      const avatarData = await createProfileAvatarImage(file)
      setFormData((prev) => ({ ...prev, avatar: avatarData }))
    } catch (error) {
      if (error instanceof ProfileImageError) {
        if (error.code === "processing-failed") {
          console.error("Unable to process profile image", error)
        }
        const message = error.code === "unsupported-type"
          ? t("JPG, PNG veya WEBP dosyası seçin.", "Choose a JPG, PNG, or WEBP file.")
          : error.code === "file-too-large"
            ? t("Fotoğraf en fazla 2 MB olabilir.", "The photo must be 2 MB or smaller.")
            : t("Fotoğraf işlenemedi. Başka bir dosya deneyin.", "The photo could not be processed. Try another file.")
        setPhotoError(message)
      } else {
        setPhotoError(t(
          "Fotoğraf yüklenemedi. Başka bir dosya deneyin.",
          "The photo could not be uploaded. Try another file."
        ))
      }
    } finally {
      setIsProcessingPhoto(false)
    }
  }

  function handleRemovePhoto() {
    setPhotoError("")
    setFormData((prev) => ({ ...prev, avatar: "" }))
  }

  function handleSave() {
    setSaveError("")
    try {
      updateUser(formData)
      setIsEditing(false)
    } catch (error) {
      console.error("Unable to save profile", error)
      setSaveError(t(
        "Profil kaydedilemedi. Tarayıcı depolama alanınızı kontrol edip tekrar deneyin.",
        "Your profile could not be saved. Check your browser storage and try again."
      ))
    }
  }

  function handleStartEditing() {
    setFormData(user)
    setPhotoError("")
    setSaveError("")
    setIsEditing(true)
  }

  function handleCancel() {
    setFormData(user)
    setPhotoError("")
    setSaveError("")
    setIsEditing(false)
  }

  const avatarDecorationClass =
    activeDecoration?.id === "decoration-golden-frame"
      ? "profile-avatar-frame--golden"
      : activeDecoration
        ? "profile-avatar-frame--sparkle"
        : ""

  const stats = [
    {
      label: t("Toplam kazanılan XP", "Total XP earned"),
      value: totalEarnedXp,
      icon: "⚡",
      accent: "profile-stat-card--primary"
    },
    {
      label: t("Kullanılabilir XP", "Available XP"),
      value: availableXp,
      icon: "✦",
      accent: "profile-stat-card--secondary"
    },
    {
      label: t("Tamamlanan görev", "Completed tasks"),
      value: completedTasks,
      icon: "✓",
      accent: "profile-stat-card--primary"
    },
    {
      label: t("Devam eden görev", "Tasks in progress"),
      value: inProgressTasks,
      icon: "⏳",
      accent: "profile-stat-card--secondary"
    },
    {
      label: t("Kazanılan rozet", "Badges earned"),
      value: earnedBadges.length,
      icon: "🏆",
      accent: "profile-stat-card--secondary"
    }
  ]

  function renderProfileEditor() {
    return (
      <section className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--theme-accent-primary)]">
            {t("Hesap", "Account")}
          </p>
          <h2 className="mt-2 text-2xl font-bold">
            {t("Profili düzenle", "Edit profile")}
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <section
            className="profile-photo-editor md:col-span-2"
            aria-busy={isProcessingPhoto}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="font-semibold text-[var(--theme-text-primary)]">
                  {t("Profil fotoğrafı", "Profile photo")}
                </h3>
                <p
                  id="profile-photo-help"
                  className="mt-1 text-sm text-[var(--theme-text-secondary)]"
                >
                  {t(
                    "Bir fotoğraf yükleyin veya aşağıdan hazır bir avatar seçin. JPG, PNG ya da WEBP · En fazla 2 MB.",
                    "Upload a photo or choose a ready-made avatar below. JPG, PNG, or WEBP · Up to 2 MB."
                  )}
                </p>
              </div>
              <label className="profile-photo-upload-button">
                <span aria-hidden="true">📷</span>
                {isProcessingPhoto
                  ? t("Fotoğraf hazırlanıyor…", "Preparing photo…")
                  : t("Fotoğraf yükle", "Upload photo")}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarUpload}
                  disabled={isProcessingPhoto}
                  aria-describedby="profile-photo-help"
                  className="sr-only"
                />
              </label>
            </div>

            {photoError && (
              <p className="mt-3 text-sm text-red-500" role="alert">
                {photoError}
              </p>
            )}

            {formData.avatar.startsWith("data:image/") && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <img
                  src={formData.avatar}
                  alt={t("Avatar önizleme", "Avatar preview")}
                  className="h-20 w-20 rounded-2xl border border-[var(--theme-border)] object-cover"
                />
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="rounded-xl border border-[var(--theme-border)] px-4 py-2 text-sm font-semibold text-[var(--theme-text-secondary)] transition hover:bg-[var(--theme-control-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)]"
                >
                  {t("Fotoğrafı kaldır", "Remove photo")}
                </button>
              </div>
            )}

            <fieldset className="mt-5 border-t border-[var(--theme-border)] pt-4">
              <legend className="mb-3 text-sm font-medium text-[var(--theme-text-secondary)]">
                {t("Hazır avatar seç", "Choose a ready-made avatar")}
              </legend>
              <div className="flex flex-wrap gap-2">
                {avatarOptions.map((avatar) => (
                  <button
                    key={avatar}
                    type="button"
                    aria-label={avatar}
                    aria-pressed={formData.avatar === avatar}
                    onClick={() => handleAvatarSelect(avatar)}
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border text-2xl transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)] ${
                      formData.avatar === avatar
                        ? "border-[var(--theme-accent-primary)] bg-[var(--theme-control-hover)]"
                        : "border-[var(--theme-border)] bg-[var(--theme-surface-secondary)] hover:bg-[var(--theme-control-hover)]"
                    }`}
                  >
                    {avatar}
                  </button>
                ))}
              </div>
            </fieldset>
          </section>

          <label className="block text-sm font-medium text-[var(--theme-text-secondary)]">
            {t("Ad", "Name")}
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="profile-form-control mt-2"
            />
          </label>

          <label className="block text-sm font-medium text-[var(--theme-text-secondary)]">
            {t("E-posta", "Email")}
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="profile-form-control mt-2"
            />
          </label>

          <label className="block text-sm font-medium text-[var(--theme-text-secondary)]">
            {t("Meslek", "Job title")}
            <input
              type="text"
              name="jobTitle"
              value={formData.jobTitle}
              onChange={handleChange}
              className="profile-form-control mt-2"
            />
          </label>

          <label className="block text-sm font-medium text-[var(--theme-text-secondary)] md:col-span-2">
            {t("Hakkında", "About")}
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows={3}
              className="profile-form-control mt-2 resize-y"
            />
          </label>

          {saveError && (
            <p className="text-sm text-red-500 md:col-span-2" role="alert">
              {saveError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-[var(--theme-border)] pt-5 sm:flex-row sm:justify-end md:col-span-2">
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-xl border border-[var(--theme-border)] px-5 py-3 font-semibold text-[var(--theme-text-secondary)] transition hover:bg-[var(--theme-control-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)]"
            >
              {t("İptal", "Cancel")}
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isProcessingPhoto}
              className="rounded-xl bg-[var(--theme-button)] px-5 py-3 font-semibold text-[var(--theme-text-primary)] transition hover:bg-[var(--theme-accent-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)]"
            >
              {t("Kaydet", "Save")}
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-8 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--theme-accent-primary)]">
            {t("Kişisel kontrol paneli", "Personal dashboard")}
          </p>
          <h1 className="text-3xl font-bold sm:text-4xl">
            {t("Profilin", "Your Profile")}
          </h1>
        </div>
        <span className="rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface-secondary)] px-4 py-2 text-sm text-[var(--theme-text-secondary)]">
          {t("Profil vitrinin", "Your profile showcase")}
        </span>
      </header>

      <section className="profile-hero glass-card relative overflow-hidden rounded-[2rem] p-6 sm:p-8">
        <div className="profile-hero__glow" aria-hidden="true" />
        <div className="relative z-10 grid items-center gap-6 lg:grid-cols-[auto_1fr_auto]">
          <div
            className={`profile-avatar-frame ${avatarDecorationClass}`}
            aria-label={
              activeDecoration
                ? t(
                    `Aktif profil süslemesi: ${activeDecoration.name.tr}`,
                    `Active profile decoration: ${activeDecoration.name.en}`
                  )
                : t("Profil avatarı", "Profile avatar")
            }
          >
            <div className="profile-avatar-frame__inner">
              {user.avatar.startsWith("data:image") ? (
                <img
                  src={user.avatar}
                  alt={t("Profil avatarı", "Profile avatar")}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-6xl sm:text-7xl" aria-hidden="true">
                  {user.avatar}
                </span>
              )}
            </div>
            {activeDecoration && (
              <span className="profile-avatar-frame__marker" aria-hidden="true">
                {activeDecoration.preview}
              </span>
            )}
          </div>

          <div className="min-w-0">
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-[var(--theme-text-secondary)]">
              {t("Profil sahibi", "Profile owner")}
            </p>
            <h2 className="wrap-break-words text-3xl font-bold sm:text-4xl">
              {user.name}
            </h2>
            <p className="mt-2 text-lg font-semibold text-[var(--theme-accent-primary)]">
              {user.jobTitle || t("Görev tutkunu", "Task enthusiast")}
            </p>
            {user.bio.trim() && (
              <p className="mt-3 max-w-2xl wrap-break-words leading-7 text-[var(--theme-text-secondary)]">
                {localizeBilingualText(user.bio, language)}
              </p>
            )}
            {activeDecoration && (
              <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface-secondary)] px-3 py-1.5 text-sm text-[var(--theme-text-primary)]">
                <span aria-hidden="true">{activeDecoration.preview}</span>
                {activeDecoration.name[language]}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleStartEditing}
            className="min-h-11 rounded-2xl bg-[var(--theme-button)] px-5 py-3 font-semibold text-[var(--theme-text-primary)] transition hover:bg-[var(--theme-accent-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)]"
          >
            {t("Profili düzenle", "Edit profile")}
          </button>
        </div>

        <div className="relative z-10 mt-7 grid gap-3 border-t border-[var(--theme-border)] pt-5 sm:grid-cols-2 xl:grid-cols-5">
          {profileDetails.map((detail) => (
            <div
              key={detail.label}
              className="flex min-w-0 items-start gap-3 rounded-2xl bg-[var(--theme-surface-secondary)] px-4 py-3"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--theme-control-hover)] text-[var(--theme-accent-primary)]"
                aria-hidden="true"
              >
                {detail.icon}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[var(--theme-text-secondary)]">
                  {detail.label}
                </p>
                <p className="mt-1 break-all text-sm font-semibold text-[var(--theme-text-primary)]">
                  {detail.value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {isEditing && renderProfileEditor()}

      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
        aria-label={t("Profil istatistikleri", "Profile statistics")}
      >
        {stats.map((stat) => (
          <article
            key={stat.label}
            className={`profile-stat-card glass-card rounded-3xl p-5 ${stat.accent}`}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-[var(--theme-text-secondary)]">
                {stat.label}
              </p>
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--theme-control-hover)] text-xl text-[var(--theme-accent-primary)]"
                aria-hidden="true"
              >
                {stat.icon}
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold text-[var(--theme-text-primary)]">
              {stat.value.toLocaleString(language === "tr" ? "tr-TR" : "en-US")}
            </p>
          </article>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <article className="glass-card rounded-3xl p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--theme-accent-primary)]">
                {t("İlerleme", "Progress")}
              </p>
              <h2 className="mt-2 text-xl font-bold">
                {t("Profil tamamlanma oranı", "Profile completion")}
              </h2>
            </div>
            <span className="text-3xl font-extrabold text-[var(--theme-text-primary)]">
              {profileCompletion}%
            </span>
          </div>
          <div
            className="profile-progress-track mt-5"
            role="progressbar"
            aria-label={t("Profil tamamlanma oranı", "Profile completion")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={profileCompletion}
          >
            <div
              className="profile-progress-fill"
              style={{ width: `${profileCompletion}%` }}
            />
          </div>
          <p className="mt-3 text-sm text-[var(--theme-text-secondary)]">
            {t(
              `${completedFields} / ${totalFields} temel alan tamamlandı`,
              `${completedFields} / ${totalFields} key fields complete`
            )}
          </p>

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-[var(--theme-text-primary)]">
              {t("Tamamlanmamış alanlar", "Incomplete fields")}
            </h3>
            {incompleteFields.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {incompleteFields.map((field) => (
                  <li
                    key={field.key}
                    className="rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface-secondary)] px-3 py-1.5 text-sm text-[var(--theme-text-secondary)]"
                  >
                    {field.label}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-secondary)] px-4 py-3 text-sm text-[var(--theme-text-secondary)]">
                {t(
                  "Temel profil alanların tamamlandı.",
                  "Your key profile fields are complete."
                )}
              </p>
            )}
          </div>
        </article>

        <article className="glass-card rounded-3xl p-6 sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--theme-accent-secondary)]">
                {t("Ödül koleksiyonu", "Achievement collection")}
              </p>
              <h2 className="mt-2 text-xl font-bold">
                {t("Rozet vitrini", "Badge showcase")}
              </h2>
            </div>
            <Link
              to="/badges"
              className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-secondary)] px-4 py-2 text-sm font-semibold text-[var(--theme-text-primary)] transition hover:bg-[var(--theme-control-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)]"
            >
              {t("Tüm rozetler", "All badges")} →
            </Link>
          </div>

          {showcasedBadges.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
              {showcasedBadges.map((badge) => (
                <div
                  key={badge.id}
                  className="profile-badge-card rounded-2xl border border-[var(--theme-border)] p-4"
                >
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--theme-control-hover)] text-3xl"
                    aria-hidden="true"
                  >
                    {badge.icon}
                  </span>
                  <h3 className="mt-3 font-bold text-[var(--theme-text-primary)]">
                    {localizeBilingualText(badge.name, language)}
                  </h3>
                  <p className="mt-1 text-sm leading-5 text-[var(--theme-text-secondary)]">
                    {localizeBilingualText(badge.description, language)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--theme-border)] bg-[var(--theme-surface-secondary)] px-5 py-8 text-center">
              <span className="text-4xl" aria-hidden="true">🏅</span>
              <p className="mt-3 font-semibold text-[var(--theme-text-primary)]">
                {t("Vitrinin için ilk rozetini kazan.", "Earn your first badge to start your showcase.")}
              </p>
              <p className="mt-1 text-sm text-[var(--theme-text-secondary)]">
                {t("Kazanılan rozetler burada görünür.", "Earned badges will appear here.")}
              </p>
            </div>
          )}
        </article>
      </section>

      {!isEditing && (
        <section className="glass-card rounded-3xl p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--theme-accent-primary)]">
                {t("Hesap", "Account")}
              </p>
              <h2 className="mt-2 text-2xl font-bold">
                {t("Profil bilgileri", "Profile details")}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleStartEditing}
              className="rounded-xl bg-[var(--theme-button)] px-4 py-2.5 font-semibold text-[var(--theme-text-primary)] transition hover:bg-[var(--theme-accent-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)]"
            >
              {t("Bilgileri düzenle", "Edit details")}
            </button>
          </div>

          <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {profileDetails.map((detail) => (
              <div
                key={detail.label}
                className="rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-secondary)] p-4"
              >
                <dt className="text-sm text-[var(--theme-text-secondary)]">
                  {detail.label}
                </dt>
                <dd className="mt-2 break-all font-semibold text-[var(--theme-text-primary)]">
                  {detail.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  )
}

export default Profile



