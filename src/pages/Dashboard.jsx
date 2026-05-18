import { useState } from "react";
import { ArrowUpRight, CheckCircle2, CircleDot, Dna, FlaskConical, Watch, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../auth/useAuth";
import { PremiumGate } from "../components/PremiumGate";
import { PayzoneModal } from "../components/payment/PayzoneModal";
import { WearablesModal } from "../components/WearablesModal";
import { useHealthData } from "../hooks/useHealthData";

const STATUS_META = {
  not_started: {
    label: "NOT STARTED",
    actionLabel: "Begin setup",
    accent: "text-[#6b7280]",
  },
  in_progress: {
    label: "35% COMPLETE",
    actionLabel: "Continue",
    accent: "text-[#8ab4ff]",
  },
  connecting: {
    label: "CONNECTING...",
    actionLabel: "Syncing",
    accent: "text-blue-400",
  },
  complete: {
    label: "COMPLETED",
    actionLabel: "Review",
    accent: "text-[#4ade80]",
  },
};

function StatusCard({ icon: Icon, title, description, status = "not_started", actionLabel, onClick }) {
  const meta = STATUS_META[status];
  const isConnecting = status === "connecting";

  return (
    <article 
      onClick={onClick}
      className="group cursor-pointer rounded-3xl border border-white/10 bg-white/[0.02] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_20px_40px_rgba(2,6,23,0.45)] backdrop-blur-xl transition hover:border-[#7da7ff]/30 hover:bg-white/[0.04] active:scale-[0.99]"
    >
      <div className="mb-8 flex items-center justify-between">
        <div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-[#020617] transition group-hover:bg-[#0a0f1d]">
          {isConnecting ? <Loader2 size={20} className="animate-spin text-blue-400" /> : <Icon size={20} className={status === "not_started" ? "text-[#6b7280]" : "text-[#8ab4ff]"} />}
        </div>
        <ArrowUpRight size={18} className="text-[#6b7280] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
      </div>

      <h3 className="text-3xl font-semibold leading-tight tracking-tight text-[#e5e7eb] transition group-hover:text-white">{title}</h3>
      <p className="mt-3 max-w-[30rem] text-2xl leading-relaxed text-[#9ca3af]">{description}</p>

      <div className="mt-7 border-t border-white/10 pt-5">
        {status === "in_progress" && (
          <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-[#1f2937]">
            <div className="h-full w-[35%] rounded-full bg-[#78a8ff]" />
          </div>
        )}
        <div className="flex items-center justify-between gap-4">
          <span className={`text-xs font-semibold uppercase tracking-[0.16em] ${meta.accent}`}>{meta.label}</span>
          <button className="text-lg font-semibold text-[#dbeafe] transition group-hover:text-white group-hover:translate-x-1">
            {actionLabel || meta.actionLabel}
          </button>
        </div>
      </div>
    </article>
  );
}

/**
 * Dashboard Component
 * 
 * The main user interface displaying the status of various modules
 * (Digital Twin, Face Scan, Wearables) and enforcing premium gates
 * for advanced follow-up metrics.
 * 
 * @component
 * @returns {React.ReactElement} The Dashboard UI.
 */
export default function Dashboard() {
  const navigate = useNavigate();
  const { user, fetchUser } = useAuth();
  const { history, loading } = useHealthData();
  const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
  const [isWearablesModalOpen, setWearablesModalOpen] = useState(false);
  const [wearableConnectionState, setWearableConnectionState] = useState("idle"); // idle, connecting
  const [isMockPremium, setIsMockPremium] = useState(false);
  
  const hasTwinProgress = Boolean(user?.onboarding_completed);
  const hasBiomarkerProgress = (history?.length || 0) > 0;
  const hasPremiumAccess = Boolean(user?.is_premium) || isMockPremium;
  const hasWearablesConnected = hasPremiumAccess || wearableConnectionState === "connected";

  const handleWearableClick = () => {
    if (hasWearablesConnected) return;
    setWearablesModalOpen(true);
  };

  const moduleCards = [
    {
      id: "twin",
      icon: Dna,
      title: "Create your twin",
      description: "Map your genetic baseline and lifestyle to initialize the predictive engine.",
      status: hasTwinProgress ? "in_progress" : "not_started",
      actionLabel: hasTwinProgress ? "Continue mapping" : "Begin mapping",
      onClick: () => navigate("/onboarding"),
    },
    {
      id: "biomarkers",
      icon: FlaskConical,
      title: "Your biological assessment",
      description: "Contactless rPPG face scan to calibrate your predictive accuracy.",
      status: hasBiomarkerProgress ? "in_progress" : "not_started",
      actionLabel: "Start Face Scan",
      onClick: () => navigate("/facescan"),
    },
    {
      id: "wearables",
      icon: Watch,
      title: "Wearables integrations",
      description: "Stream live HRV, recovery, and sleep telemetry from your devices.",
      status: hasWearablesConnected ? "complete" : (wearableConnectionState === "connecting" ? "connecting" : "not_started"),
      actionLabel: hasWearablesConnected ? "Device connected" : "Connect device",
      onClick: handleWearableClick,
    },
  ];

  const followUps = [
    {
      text: "Pending — blood work validation for the April cycle",
      tag: "IN PROGRESS",
      tone: "text-[#8ab4ff]",
    },
    {
      text: "Action required — adjust nocturnal recovery target by 4.2%",
      tag: "ACTION REQUIRED",
      tone: "text-[#fca5a5]",
    },
    {
      text: "Insight — sleep regularity improved by 12% over 14 days",
      tag: "READ",
      tone: "text-[#9ca3af]",
    },
  ];

  if (loading) {
    return (
      <div className="grid min-h-[400px] place-items-center rounded-3xl border border-white/10 bg-white/[0.02] p-5 text-[#9ca3af]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin text-[#8ab4ff]" />
          <p className="text-sm font-medium">Synchronizing your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <section className="mx-auto w-full max-w-5xl space-y-7 pb-8 selection:bg-blue-500/30">
      <header className="rounded-3xl border border-white/10 bg-gradient-to-r from-[#0b1224] via-[#050a16] to-[#030712] p-7 shadow-[0_24px_50px_rgba(2,6,23,0.55)]">
        <p className="inline-flex animate-pulse items-center gap-2 rounded-full border border-[#7da7ff]/35 bg-[#7da7ff]/10 px-4 py-1.5 text-xs font-semibold text-[#9fb7ff]">
          <CircleDot size={14} /> Synchronizing markers — phase 1 of 3
        </p>
        <h1 className="mt-5 text-5xl font-semibold tracking-tight text-[#e5e7eb] md:text-6xl">System initialization</h1>
        <p className="mt-4 max-w-2xl text-2xl leading-relaxed text-[#9ca3af]">
          Your digital twin is calibrating against your latest physiological signals. Complete the three modules below to unlock prevention insights.
        </p>
      </header>

      <div className="grid gap-5">
        {moduleCards.map((card) => (
          <StatusCard key={card.title} {...card} />
        ))}
      </div>

      <PremiumGate
        isPremium={hasPremiumAccess}
        onUnlock={() => navigate('/pricing')}
        title="Premium Dashboard Layer"
        description="Upgrade to Premium to access follow-up tasks, clinician actions and advanced monitoring timelines."
      >
      <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_16px_38px_rgba(2,6,23,0.42)] backdrop-blur-xl transition hover:border-white/20">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-4xl font-semibold text-[#e5e7eb]">Follow up</h2>
            <p className="mt-2 text-2xl text-[#9ca3af]">Open items from your twin and clinicians.</p>
          </div>
          <button className="text-lg font-semibold text-[#9ca3af] transition hover:text-white">View all</button>
        </div>
        <div className="space-y-3">
          {followUps.map((item) => (
            <div key={item.text} className="group flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#020712] px-5 py-4 transition hover:bg-[#0a0f1d] hover:border-white/20">
              <p className="max-w-[32rem] text-xl leading-relaxed text-[#d1d5db] transition group-hover:text-white">{item.text}</p>
              <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${item.tone}`}>{item.tag}</span>
            </div>
          ))}
        </div>
      </section>
      </PremiumGate>

      {!hasPremiumAccess && (
        <div className="rounded-2xl border border-[#7da7ff]/30 bg-[#7da7ff]/10 p-4 transition hover:bg-[#7da7ff]/15">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-[#dbeafe]">Upgrade to Premium to unlock persistent wearable integrations and clinician timelines.</p>
            <button
              onClick={() => navigate('/pricing')}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7da7ff] to-[#4f79d9] px-5 py-2 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 active:scale-95"
            >
              <CheckCircle2 size={16} /> Upgrade
            </button>
          </div>
        </div>
      )}

      <PayzoneModal 
        isOpen={isPaymentModalOpen} 
        onClose={() => setPaymentModalOpen(false)} 
        onSuccess={() => {
          setPaymentModalOpen(false);
          setIsMockPremium(true);
          fetchUser();
        }} 
      />

      <WearablesModal
        isOpen={isWearablesModalOpen}
        onClose={() => setWearablesModalOpen(false)}
        onSuccess={() => {
          setWearablesModalOpen(false);
          setWearableConnectionState("connected");
          if (!hasPremiumAccess) setPaymentModalOpen(true);
        }}
      />
    </section>
  );
}
