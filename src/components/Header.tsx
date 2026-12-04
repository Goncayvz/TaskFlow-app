import { useLanguage } from "../context/LanguageContext"

function Header(){
    const { t } = useLanguage()

    return(
        <div className="mb-8 flex min-w-0 items-center justify-between">
            <div className="min-w-0">
                <h2 className="text-2xl font-bold sm:text-3xl">
                    {t("Gösterge Paneli", "Dashboard")}
                </h2>
                <p className="mt-1 break-words text-sm text-zinc-400 sm:text-base">
                    {t("Görevlerinizi ve verimliliğinizi yönetin", "Manage your tasks and productivity")}
                </p>
            </div>
        </div>
    )
}
export default Header
