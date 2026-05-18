import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "./auth/useAuth";
import { Navbar } from "./components/Navbar";

export default function App() {
  const location = useLocation();
  const { user, loading } = useAuth();
  const isAuthRoute = location.pathname === "/login" || location.pathname === "/auth/callback";
  const isOnboardingRoute = location.pathname === "/onboarding";
  const isScoreDashboardRoute = location.pathname === "/score-dashboard";
  const isLandingRoute = location.pathname === "/";

  const onboardingCompleted = Boolean(user?.onboarding_completed);

  if (!isAuthRoute) {
    if (loading) {
      return <div className="min-h-screen grid place-items-center text-[var(--color-text-muted)]">Checking session...</div>;
    }

    if (!user && !isScoreDashboardRoute && !isLandingRoute) {
      return <Navigate to="/login" replace />;
    }

    if (!isOnboardingRoute && !isScoreDashboardRoute && !onboardingCompleted) {
      return <Navigate to="/onboarding" replace />;
    }

    if (isOnboardingRoute && onboardingCompleted) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  if (isAuthRoute && !loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const isImageBackgroundRoute = isAuthRoute;

  const appClass = isImageBackgroundRoute
    ? "min-h-screen bg-[var(--color-page-bg)] bg-[url('/young-fitness-instructor.jpg')] bg-cover bg-no-repeat bg-right bg-fixed text-[var(--color-page-text)]"
    : "min-h-screen bg-[var(--color-page-bg)] text-[var(--color-page-text)]";

  const mainClass = isAuthRoute
    ? "min-h-[calc(100vh-92px)] grid items-center pt-2 px-4 pb-10"
    : isOnboardingRoute
      ? "w-full py-0 px-4 md:px-6"
    : isLandingRoute
      ? "w-full p-0"
    : "max-w-[1200px] mx-auto p-4";

  return (
    <div className={appClass}>
      <Navbar />
      <main className={mainClass}>
        <Outlet />
      </main>
    </div>
  );
}
