import { useNotification } from "../context/NotificationContext"

function NotificationContainer() {
  const { notifications } = useNotification()

  return (
    <div className="fixed top-4 left-4 right-4 sm:left-auto sm:right-4 z-50 space-y-2 pointer-events-none">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          role={notification.type === "error" ? "alert" : "status"}
          aria-live={notification.type === "error" ? "assertive" : "polite"}
          aria-atomic="true"
          className={`p-4 rounded-lg shadow-lg animate-slideIn pointer-events-auto max-w-md sm:max-w-sm ml-auto ${
            notification.type === "success"
              ? "bg-[#166534] text-white"
              : notification.type === "error"
              ? "bg-[#991b1b] text-white"
              : notification.type === "warning"
              ? "bg-[#854d0e] text-white"
              : "bg-[#1d4ed8] text-white"
          }`}
        >
          {notification.message}
        </div>
      ))}
    </div>
  )
}

export default NotificationContainer




