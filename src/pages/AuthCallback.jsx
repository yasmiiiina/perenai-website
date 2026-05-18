import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { useAuth } from "../auth/useAuth";

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();
  const [error, setError] = useState("");

  useEffect(() => {
    const token = searchParams.get("token");
    if (!token) {
      setError("Missing token in callback response.");
      return;
    }

    loginWithToken(token)
      .then(() => navigate("/dashboard", { replace: true }))
      .catch(() => setError("Google authentication failed."));
  }, [searchParams, loginWithToken, navigate]);

  return (
    <section className="w-full grid place-items-start">
      <div className="w-[min(620px,calc(100vw-2rem))] bg-[var(--color-card-bg)] border border-[var(--color-card-border)] rounded-[24px] px-[1.7rem] py-8 shadow-[var(--shadow-card)]">
        <p>{error || "Completing Google sign-in..."}</p>
      </div>
    </section>
  );
}
