import { useState } from "react"
import type { ChangeEvent } from "react"
import type { Task, User } from "../data/types"
import { useBadge } from "../context/BadgeContext"
import { useUser } from "../context/UserContext"
import { useLanguage } from "../context/LanguageContext"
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
  | "phone"
  | "jobTitle"
  | "bio"

function isEditableProfileField(field: string): field is EditableProfileField {
  return field === "name"
    || field === "email"
    || field === "phone"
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
  const { t } = useLanguage()
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState(user)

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
  const badgeCount = getEarnedBadgesList().length

  const profileFields :(keyof User)[]= [
    "name",
    "email",
    "phone",
    "bio",
    "jobTitle",
    "avatar"
  ]

  const completedFields = profileFields.filter(
    (key) => formData[key] && formData[key].toString().trim().length > 0
  ).length

  const profileCompletion = Math.round((completedFields / profileFields.length) * 100)

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target
    if (!isEditableProfileField(name)) return
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  function handleAvatarSelect(avatar:string) {
    setFormData((prev) => ({ ...prev, avatar }))
  }

  function handleAvatarUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const avatarData = reader.result
      if (typeof avatarData === "string") {
        setFormData((prev) => ({ ...prev, avatar: avatarData }))
      }
    }
    reader.readAsDataURL(file)
  }

  function handleSave() {
    updateUser(formData)
    setIsEditing(false)
  }

  function handleCancel() {
    setFormData(user)
    setIsEditing(false)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:p-8">
      <h1 className="mb-8 text-2xl font-bold sm:text-3xl">{t("Kullanıcı profili", "User Profile")}</h1>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
        <div className="glass-card p-5 sm:p-8 rounded-3xl border border-white/10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
            {user.avatar?.startsWith("data:image") ? (
              <img
                src={user.avatar}
                alt={t("Profil resmi", "Profile image")}
                className="w-28 h-28 rounded-full object-cover border border-white/10"
              />
            ) : (
              <div className="text-7xl bg-blue-500/20 w-28 h-28 rounded-full flex items-center justify-center">
                {user.avatar}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h2 className="wrap-break-words text-2xl font-bold sm:text-3xl">{user.name}</h2>
              <p className="text-blue-300 text-sm uppercase tracking-wide mb-2">
                {user.jobTitle || t("Görev tutkunu", "Task enthusiast")}
              </p>
              <p className="wrap-break-words leading-7 text-zinc-300">{user.bio}</p>
            </div>
          </div>

          <div className="grid gap-4 mt-8 sm:grid-cols-2 xl:grid-cols-4">
            <div className="glass-card p-5 rounded-3xl border border-white/10">
              <p className="text-zinc-400 text-sm">{t("Tamamlanan görevler", "Completed Tasks")}</p>
              <p className="text-3xl font-semibold mt-3">{completedTasks}</p>
            </div>
            <div className="glass-card p-5 rounded-3xl border border-white/10">
              <p className="text-zinc-400 text-sm">{t("Devam eden görevler", "In Progress")}</p>
              <p className="text-3xl font-semibold mt-3">{inProgressTasks}</p>
            </div>
            <div className="glass-card p-5 rounded-3xl border border-white/10">
              <p className="text-zinc-400 text-sm">{t("Kazanılan rozetler", "Earned Badges")}</p>
              <p className="text-3xl font-semibold mt-3">{badgeCount}</p>
            </div>
            <div className="glass-card p-5 rounded-3xl border border-white/10">
              <p className="text-zinc-400 text-sm">{t("Profil tamamlanma oranı", "Profile Completion")}</p>
              <p className="text-3xl font-semibold mt-3">{profileCompletion}%</p>
            </div>
          </div>

          <div className="mt-8 glass-card p-5 rounded-3xl border border-white/10 bg-white/5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-zinc-400">{t("Profil durumu", "Profile status")}</span>
              <span className="text-sm text-zinc-200 font-medium">{profileCompletion}%</span>
            </div>
            <div className="h-3 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-linearnpm run typecheck-to-r from-blue-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${profileCompletion}%` }}
              />
            </div>
          </div>
        </div>

        <div className="glass-card p-5 sm:p-8 rounded-3xl border border-white/10">
          {!isEditing ? (
            <>
              <h2 className="text-2xl font-bold mb-6">{t("Profil detayları", "Profile Details")}</h2>

              <div className="grid gap-5">
                <div className="grid gap-2">
                  <span className="text-zinc-400 text-sm">{t("E-posta", "Email")}</span>
                  <p className="wrap-break-words text-white">{user.email}</p>
                </div>

                <div className="grid gap-2">
                  <span className="text-zinc-400 text-sm">{t("Telefon", "Phone")}</span>
                  <p className="wrap-break-words text-white">{user.phone}</p>
                </div>
              </div>

              <button
                onClick={() => {
                  setFormData(user)
                  setIsEditing(true)
                }}
                className="mt-8 w-full bg-blue-500 hover:bg-blue-600 px-6 py-3 rounded-3xl"
              >
                {t("Profili düzenle", "Edit Profile")}
              </button>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold mb-6">{t("Profili düzenle", "Edit Profile")}</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-zinc-400 text-sm mb-2">{t("Ad", "Name")}</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full p-3 bg-zinc-950 rounded-3xl border border-white/10"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 text-sm mb-2">{t("E-posta", "Email")}</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full p-3 bg-zinc-950 rounded-3xl border border-white/10"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 text-sm mb-2">{t("Telefon", "Phone")}</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full p-3 bg-zinc-950 rounded-3xl border border-white/10"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 text-sm mb-2">{t("Meslek", "Job Title")}</label>
                  <input
                    type="text"
                    name="jobTitle"
                    value={formData.jobTitle}
                    onChange={handleChange}
                    className="w-full p-3 bg-zinc-950 rounded-3xl border border-white/10"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 text-sm">{t("Hakkında", "Bio")}</label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    rows={3}
                    className="w-full p-3 bg-zinc-950 rounded-3xl border border-white/10"
                  />
                </div>

                <div className="grid gap-2">
                  <label className="block text-zinc-400 text-sm mb-2">{t("Avatar seçimi", "Avatar Selection")}</label>
                  <div className="flex flex-wrap gap-2">
                    {avatarOptions.map((avatar) => (
                      <button
                        key={avatar}
                        type="button"
                        onClick={() => handleAvatarSelect(avatar)}
                        className={`w-12 h-12 rounded-full border flex items-center justify-center text-2xl ${
                          formData.avatar === avatar
                            ? "border-blue-400 bg-blue-500/20"
                            : "border-white/10 bg-white/5"
                        }`}
                      >
                        {avatar}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-400 text-sm mb-2">{t("Profil fotoğrafı yükle", "Upload Profile Photo")}</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="w-full text-sm text-zinc-400 file:bg-blue-500 file:text-white file:px-4 file:py-2 file:rounded-full"
                  />
                  {formData.avatar?.startsWith("data:image") && (
                    <img
                      src={formData.avatar}
                      alt={t("Avatar önizleme", "Avatar preview")}
                      className="mt-3 w-24 h-24 rounded-full object-cover border border-white/10"
                    />
                  )}
                </div>

              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
                <button
                  onClick={handleSave}
                  className="flex-1 bg-green-500 hover:bg-green-600 px-6 py-3 rounded-3xl"
                >
                  {t("Kaydet", "Save")}
                </button>
                <button
                  onClick={handleCancel}
                  className="flex-1 bg-red-500 hover:bg-red-600 px-6 py-3 rounded-3xl"
                >
                  {t("İptal", "Cancel")}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Profile



