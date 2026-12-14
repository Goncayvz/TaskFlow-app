
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { UserProvider } from "./context/UserContext";
import { BadgeProvider } from "./context/BadgeContext";
import { NotificationProvider } from "./context/NotificationContext";
import { LanguageProvider } from "./context/LanguageContext";
import { ProgressionProvider } from "./context/ProgressionContext";
import { ThemeProvider } from "./context/ThemeContext";
import MainLayout from "./layouts/MainLayout";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Tasks = lazy(() => import("./pages/Tasks"));
const Focus = lazy(() => import("./pages/Focus"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Profile = lazy(() => import("./pages/Profile"));
const Badges = lazy(() => import("./pages/Badges"));
const Store = lazy(() => import("./pages/Store"));

function App() {
  return (
    <LanguageProvider>
      <UserProvider>
        <BadgeProvider>
          <NotificationProvider>
            <ProgressionProvider>
              <ThemeProvider>
                <BrowserRouter>
                  <Suspense fallback={<div>Sayfa yükleniyor...</div>}>
                    <Routes>
                      <Route path="/" element={<MainLayout />}>
                        <Route index element={<Dashboard />} />
                        <Route path="tasks" element={<Tasks />} />
                        <Route path="focus" element={<Focus />} />
                        <Route path="analytics" element={<Analytics />} />
                        <Route path="profile" element={<Profile />} />
                        <Route path="badges" element={<Badges />} />
                        <Route path="store" element={<Store />} />
                      </Route>
                    </Routes>
                  </Suspense>
                </BrowserRouter>
              </ThemeProvider>
            </ProgressionProvider>
          </NotificationProvider>
        </BadgeProvider>
      </UserProvider>
    </LanguageProvider>
  );
}

export default App;
