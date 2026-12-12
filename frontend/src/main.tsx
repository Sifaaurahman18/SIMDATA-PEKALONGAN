import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "./index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { RequireAuth } from "./components/auth/RequireAuth";
import { RoleGate } from "./components/auth/RoleGate";
import AppLayout from "./components/layout/AppLayout";
import DatasetPage from "./pages/app/DatasetPage";
import FindingsPage from "./pages/app/FindingsPage";
import HomePage from "./pages/app/HomePage";
import UsersPage from "./pages/app/UsersPage";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import StyleguidePage from "./pages/StyleguidePage";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/masuk" element={<LoginPage />} />
        <Route path="/daftar" element={<RegisterPage />} />
        <Route path="/styleguide" element={<StyleguidePage />} />
        {/* Aplikasi internal: menu dan akses mengikuti peran (lib/roles.ts). */}
        <Route
          path="/app"
          element={
            <RequireAuth>{(user) => <AppLayout user={user} />}</RequireAuth>
          }
        >
          <Route index element={<HomePage />} />
          <Route path="dataset" element={<DatasetPage />} />
          <Route
            path="temuan"
            element={
              <RoleGate allow={["admin", "pengelola"]}>
                <FindingsPage />
              </RoleGate>
            }
          />
          <Route
            path="pengguna"
            element={
              <RoleGate allow={["admin"]}>
                <UsersPage />
              </RoleGate>
            }
          />
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
