import { createBrowserRouter, redirect } from "react-router-dom";

import App from "../App";
import AuthCallback from "../pages/AuthCallback";
import Dashboard from "../pages/Dashboard";
import LandingPage from "../pages/LandingPage";
import Login from "../pages/Login";
import Onboarding from "../pages/Onboarding";
import PaymentFailure from "../pages/PaymentFailure";
import PaymentSuccess from "../pages/PaymentSuccess";
import ScoreDashboard from "../pages/ScoreDashboard";
import FaceScanPage from "../pages/FaceScanPage";
import PricingPage from "../pages/PricingPage";
import { getToken } from "../utils/token";
import { ProtectedRoute } from "./ProtectedRoute";

function redirectIfAuthenticated() {
  const token = getToken();
  if (token) {
    throw redirect("/");
  }
  return null;
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <LandingPage />,
      },
      {
        path: "dashboard",
        element: (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: "onboarding",
        element: (
          <ProtectedRoute>
            <Onboarding />
          </ProtectedRoute>
        ),
      },
      {
        path: "score-dashboard",
        element: <ScoreDashboard />,
      },
      {
        path: "facescan",
        element: (
          <ProtectedRoute>
            <FaceScanPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "pricing",
        element: <PricingPage />,
      },
      {
        path: "login",
        loader: redirectIfAuthenticated,
        element: <Login />,
      },
      {
        path: "auth/callback",
        loader: redirectIfAuthenticated,
        element: <AuthCallback />,
      },
      {
        path: "payment/success",
        element: (
          <ProtectedRoute>
            <PaymentSuccess />
          </ProtectedRoute>
        ),
      },
      {
        path: "payment/failure",
        element: (
          <ProtectedRoute>
            <PaymentFailure />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);
