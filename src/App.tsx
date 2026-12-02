import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";
import ConnectBoxClarity from "./components/ConnectBoxClarity";
import DetectiveLayout from "./components/DetectiveLayout";
import GoogleAnalytics from "./components/GoogleAnalytics";
import HpLayout from "./components/HpLayout";
import LpLayout from "./components/LpLayout";
import { DETECTIVE_PAGE_ENABLED, DETECTIVE_SITE_URL } from "./constants";
import CompanyPage from "./pages/CompanyPage";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import ConnectBoxPage from "./pages/business/ConnectBoxPage";
import DetectivePage from "./pages/business/DetectivePage";
import AdsLpPage from "./pages/AdsLpPage";
import LpPage from "./pages/LpPage";

function LegacyConnectBoxServiceRedirect() {
  const { slug } = useParams();
  return <Navigate to={`/connect-box/${slug ?? ""}`} replace />;
}

function ExternalRedirect({ to }: { to: string }) {
  useEffect(() => {
    window.location.replace(to);
  }, [to]);
  return null;
}

/** BrowserRouter / StaticRouter 共通のルートツリー */
export function AppRoutes() {
  return (
    <>
      <GoogleAnalytics />
      <ConnectBoxClarity />
      <Routes>
        <Route element={<HpLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/connect-box" element={<ConnectBoxPage />} />
          <Route path="/company" element={<CompanyPage />} />
        </Route>

        {DETECTIVE_PAGE_ENABLED ? (
          <Route element={<DetectiveLayout />}>
            <Route path="/detective" element={<DetectivePage />} />
          </Route>
        ) : (
          <Route
            path="/detective"
            element={<ExternalRedirect to={DETECTIVE_SITE_URL} />}
          />
        )}

        {/* 広告専用（noindex）。通常の :slug より先に定義する */}
        <Route path="/connect-box/ads/:slug" element={<LpLayout />}>
          <Route index element={<AdsLpPage />} />
        </Route>

        <Route path="/connect-box/:slug" element={<LpLayout />}>
          <Route index element={<LpPage />} />
        </Route>

        {/* 旧URL互換 */}
        <Route path="/connectbox" element={<Navigate to="/connect-box" replace />} />
        <Route path="/connectbox/:slug" element={<LegacyConnectBoxServiceRedirect />} />
        <Route path="/business/connectbox" element={<Navigate to="/connect-box" replace />} />
        <Route path="/business/connect-box" element={<Navigate to="/connect-box" replace />} />
        <Route path="/jewelry" element={<Navigate to="/" replace />} />
        <Route path="/incubation" element={<Navigate to="/" replace />} />
        <Route path="/business/jewelry" element={<Navigate to="/" replace />} />
        <Route path="/business/incubation" element={<Navigate to="/" replace />} />
        <Route
          path="/business/detective"
          element={
            DETECTIVE_PAGE_ENABLED ? (
              <Navigate to="/detective" replace />
            ) : (
              <ExternalRedirect to={DETECTIVE_SITE_URL} />
            )
          }
        />
        <Route path="/lp/:slug" element={<LegacyConnectBoxServiceRedirect />} />
        <Route path="/services/:slug" element={<LegacyConnectBoxServiceRedirect />} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
