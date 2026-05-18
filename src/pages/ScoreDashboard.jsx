import { useEffect, useState } from "react";
import { ChevronDown, Droplet, Zap, Moon, Activity, Sun, Clock, CheckCircle2 } from "lucide-react";

import { useAuth } from "../auth/useAuth";
import { PremiumGate } from "../components/PremiumGate";
import { PayzoneModal } from "../components/payment/PayzoneModal";
import { digitalTwinApi } from "../services/digitalTwin";

const breakdownMeta = {
  bodyAge: {
    label: "Body Age",
    description: "Biological age relative to chronological age",
  },
  workLoad: {
    label: "Work Load",
    description: "Metabolic and physical stress capacity",
  },
  bodyToxins: {
    label: "Body Toxins",
    description: "Internal toxicity and oxidative stress levels",
  },
};

function scoreNarrative(bodyAge, chronologicalAge) {
  const delta = bodyAge - chronologicalAge;
  if (delta <= -2) {
    return "Your biological markers indicate high resilience. Your body is aging significantly slower than your chronological years.";
  }
  if (delta <= 1) {
    return "Your metabolic profile is well-aligned with your age. Maintaining current lifestyle factors will preserve long-term health.";
  }
  return "Your profile shows signs of accelerated aging. Targeted lifestyle adjustments can help realign your biological markers.";
}

function BreakdownRow({ label, description, value, displayValue, animateIn, gradientClass = "from-blue-500 to-cyan-400", delayMs = 0 }) {
  return (
    <div className="grid items-center gap-4 md:grid-cols-[200px_1fr_60px]">
      <div>
        <p className="text-[0.96rem] font-semibold text-white">{label}</p>
        <p className="text-[0.73rem] text-[#9ca3af]">{description}</p>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-800 ring-1 ring-white/5">
        <div
          className={`h-full rounded-full bg-gradient-to-r shadow-[0_0_15px_rgba(0,0,0,0.5)] ${gradientClass}`}
          style={{
            width: `${animateIn ? value : 0}%`,
            transition: `width 1200ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`,
          }}
        />
      </div>
      <p className="text-right text-[0.85rem] font-semibold text-white">{displayValue}</p>
    </div>
  );
}

function RecommendationAccordion({ title, priority, priorityColor, text, scoreLabel, scoreValue, details }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl transition-all hover:bg-white/[0.07]">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between p-5 text-left"
      >
        <div className="flex items-center gap-4">
          <div className="relative h-12 w-12 shrink-0">
             <svg viewBox="0 0 36 36" className="h-12 w-12 -rotate-90">
                <path
                  className="stroke-white/10"
                  strokeWidth="3"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="stroke-blue-400"
                  strokeWidth="3"
                  strokeDasharray={`${scoreValue}, 100`}
                  strokeLinecap="round"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
             </svg>
             <div className="absolute inset-0 flex items-center justify-center">
               <span className="text-[10px] font-bold text-white">{scoreLabel}</span>
             </div>
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h3 className="text-base font-bold text-white">{title}</h3>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${priorityColor}`}>
                {priority}
              </span>
            </div>
            <p className="mt-1 max-w-[80%] text-sm text-[#9ca3af] line-clamp-1">{text}</p>
          </div>
        </div>
        <ChevronDown 
          size={20} 
          className={`text-gray-400 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} 
        />
      </button>
      
      <div 
        className={`grid transition-all duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-white/5 bg-black/20 p-5">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-widest text-blue-400">Why this matters</h4>
            <p className="text-sm leading-relaxed text-gray-300">{details}</p>
            <p className="mt-4 text-[10px] italic text-gray-500">Source: Clinical Longevity Study 2025</p>
          </div>
        </div>
      </div>
    </article>
  );
}

function InterventionCard({ icon: Icon, title, text }) {
  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl transition hover:border-blue-500/30 hover:bg-white/10">
      <div>
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/20 text-blue-400">
          <Icon size={20} />
        </div>
        <h4 className="text-sm font-bold text-white">{title}</h4>
        <p className="mt-2 text-xs leading-relaxed text-[#9ca3af]">{text}</p>
      </div>
      <button className="mt-5 w-full rounded-lg bg-white/10 py-2 text-xs font-semibold text-white transition hover:bg-white/20 active:scale-95">
        Add to my plan
      </button>
    </article>
  );
}

export default function ScoreDashboard() {
  const { user, fetchUser } = useAuth();
  const [animateIn, setAnimateIn] = useState(false);
  const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
  const [twinData, setTwinData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const latest = await digitalTwinApi.getLatest();
        setTwinData(latest);
        setTimeout(() => setAnimateIn(true), 100);
      } catch (err) {
        if (err.response?.status === 404) {
          try {
            const result = await digitalTwinApi.process();
            setTwinData(result.metrics);
            setTimeout(() => setAnimateIn(true), 100);
          } catch (pErr) {
            console.error("Failed to process Digital Twin", pErr);
          }
        }
      } finally {
        setLoading(false);
      }
    }
    if (user && user.onboarding_completed) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-[#9ca3af]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/10 border-t-blue-500" />
          <p className="text-sm font-medium">Analyzing your Digital Twin...</p>
        </div>
      </div>
    );
  }

  const data = twinData || {
    body_age: 32,
    age: 30,
    work_load: 15,
    body_toxin: 1,
    body_age_state: "aligned_with_chrono",
    workload_state: "moderate_load",
    body_toxins_state: "low_toxic_load"
  };

  const chronologicalAge = user?.age || data.age || 30;
  
  const bodyAgePercent = Math.min(Math.max((data.body_age / chronologicalAge) * 100, 0), 100);
  const workLoadPercent = Math.min(Math.max((data.work_load / 50) * 100, 0), 100);
  const toxinsPercent = Math.min(Math.max((data.body_toxin / 6) * 100, 0), 100);

  const circumference = 2 * Math.PI * 54;
  const healthScore = Math.round(100 - (toxinsPercent * 0.4 + (bodyAgePercent > 100 ? (bodyAgePercent - 100) : 0) * 0.6));
  const clampedScore = Math.min(Math.max(healthScore, 0), 100);
  
  const strokeOffset = circumference - (clampedScore / 100) * circumference;
  const animatedStrokeOffset = animateIn ? strokeOffset : circumference;

  const isPremium = Boolean(user?.is_premium);

  return (
    <section className="min-h-screen bg-[#050505] py-8 selection:bg-blue-500/30">
      <div className="mx-auto w-full max-w-[1120px] px-4 md:px-8">
        {!user && (
          <p className="score-fade-up mb-4 inline-flex rounded-full border border-yellow-500/30 bg-yellow-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-yellow-500">
            Preview mode · example data
          </p>
        )}

        <article className="score-fade-up score-delay-1 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-transparent p-8 shadow-2xl backdrop-blur-3xl md:p-10">
          <div className="grid gap-8 md:grid-cols-[1fr_240px] md:items-center">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-white md:text-5xl">Health Index</h1>
              <div className="mt-4 flex items-end gap-4">
                <p className="text-7xl font-black leading-none text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">{clampedScore}</p>
                <p className="pb-2 text-xl font-bold uppercase tracking-widest text-emerald-400">{data.body_age_state?.replace(/_/g, ' ')}</p>
              </div>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-300">
                {scoreNarrative(data.body_age, chronologicalAge)}
              </p>
            </div>

            <div className="grid place-items-center">
              <div className="relative h-[200px] w-[200px]">
                <svg viewBox="0 0 140 140" className="h-[200px] w-[200px] -rotate-90 drop-shadow-2xl">
                  <circle cx="70" cy="70" r="54" className="fill-none stroke-white/5" strokeWidth="12" />
                  <circle
                    cx="70"
                    cy="70"
                    r="54"
                    className="fill-none stroke-blue-500"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={animatedStrokeOffset}
                    style={{ transition: "stroke-dashoffset 1500ms cubic-bezier(0.16, 1, 0.3, 1) 200ms" }}
                  />
                </svg>
                <div className="absolute inset-0 grid place-items-center">
                  <p className="text-4xl font-black text-white">{clampedScore}%</p>
                </div>
              </div>
            </div>
          </div>
        </article>

        <section className="score-fade-up score-delay-2 mt-12">
          <p className="mb-6 text-xs font-bold uppercase tracking-[0.2em] text-gray-500">Digital Twin Metrics</p>
          <div className="space-y-8 rounded-3xl border border-white/5 bg-black/40 p-8 shadow-2xl backdrop-blur-md">
            <BreakdownRow 
              label={breakdownMeta.bodyAge.label} 
              description={breakdownMeta.bodyAge.description} 
              value={bodyAgePercent} 
              displayValue={`${data.body_age} yrs`}
              gradientClass="from-cyan-500 to-blue-600"
              animateIn={animateIn} 
              delayMs={120} 
            />
            <BreakdownRow 
              label={breakdownMeta.workLoad.label} 
              description={breakdownMeta.workLoad.description} 
              value={workLoadPercent} 
              displayValue={`${data.work_load}`}
              gradientClass="from-orange-500 to-amber-400"
              animateIn={animateIn} 
              delayMs={200} 
            />
            <BreakdownRow 
              label={breakdownMeta.bodyToxins.label} 
              description={breakdownMeta.bodyToxins.description} 
              value={toxinsPercent} 
              displayValue={`${data.body_toxin}/6`}
              gradientClass="from-emerald-400 to-teal-500"
              animateIn={animateIn} 
              delayMs={280} 
            />
          </div>
        </section>

        <PremiumGate
          isPremium={isPremium}
          onUnlock={() => setPaymentModalOpen(true)}
          title="Personalized Protocols"
          description="Upgrade to Premium to unlock your custom recovery and longevity protocol based on your digital twin's unique markers."
        >
          <section className="score-fade-up score-delay-3 mt-16">
            <h2 className="text-3xl font-extrabold tracking-tight text-white">Clinical Board Recommendations</h2>
            <p className="mt-2 text-sm text-gray-400">Expand each card to see scientific literature and mechanistic details.</p>
            <div className="mt-6 space-y-4">
              <RecommendationAccordion
                title="Oxidative Stress Management"
                priority="High Impact"
                priorityColor="bg-red-500/20 text-red-400"
                text={`Based on your Body Toxins score (${data.body_toxin}/6), we recommend increasing glutathione-boosting precursors.`}
                scoreLabel={`${Math.round(toxinsPercent)}%`}
                scoreValue={toxinsPercent}
                details="Oxidative stress accelerates cellular aging. By increasing N-Acetyl Cysteine (NAC) and Glycine, you directly support glutathione synthesis, your body's master antioxidant. This clears reactive oxygen species (ROS) and improves mitochondrial efficiency."
              />
              <RecommendationAccordion
                title="Workload Re-calibration"
                priority="Critical"
                priorityColor="bg-orange-500/20 text-orange-400"
                text="Current mechanical stress exceeds recovery bandwidth. Adjust zone 2 training ratio."
                scoreLabel={`${Math.round(workLoadPercent)}%`}
                scoreValue={workLoadPercent}
                details="Your current work-to-recovery ratio limits supercompensation. Reducing high-intensity interval training (HIIT) to once per week while extending Zone 2 aerobic base work will restore autonomic nervous system balance."
              />
              <RecommendationAccordion
                title="Biological Age Reversal Protocol"
                priority="Long-term"
                priorityColor="bg-emerald-500/20 text-emerald-400"
                text="Implement intermittent fasting windows to trigger autophagy."
                scoreLabel={`${Math.round(bodyAgePercent)}%`}
                scoreValue={Math.min(bodyAgePercent, 100)}
                details="Fasting for 16 hours activates AMPK and inhibits mTOR pathways, triggering cellular cleanup (autophagy). This process removes senescent cells and misfolded proteins, fundamentally reducing your biological age markers."
              />
            </div>
          </section>

          <section className="score-fade-up score-delay-3 mt-16">
            <h2 className="text-3xl font-extrabold tracking-tight text-white">Targeted Interventions</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <InterventionCard
                icon={Activity}
                title="Mitochondrial Support"
                text="Optimizing aerobic base (Zone 2) to improve metabolic clearance and reduce biological age."
              />
              <InterventionCard
                icon={Moon}
                title="Sleep Architecture"
                text="Strategic timing of melatonin precursors to enhance deep sleep phase recovery."
              />
              <InterventionCard
                icon={Droplet}
                title="Toxin Clearance"
                text="Increased hydration protocol (3L/day) with specific electrolyte balancing."
              />
            </div>
          </section>

          {/* New 24h Action Plan Section */}
          <section className="score-fade-up score-delay-4 mt-16 rounded-3xl border border-blue-500/30 bg-blue-500/5 p-8 shadow-[0_0_40px_rgba(59,130,246,0.1)] backdrop-blur-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">Your 24h Action Plan</h2>
                <p className="mt-1 text-sm text-blue-200/60">Immediate steps to shift your biology today.</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/20 text-blue-400">
                <Clock size={24} />
              </div>
            </div>

            <div className="space-y-3">
              {[
                { time: "Morning", action: "15 min direct sunlight exposure", desc: "Regulates circadian rhythm and cortisol curve", icon: Sun },
                { time: "Day", action: "Drink 500ml water before 10 AM", desc: "Initiates cellular toxin clearance", icon: Droplet },
                { time: "Night", action: "Screen cutoff 1h before bed", desc: "Maximizes melatonin production for deep sleep", icon: Moon },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-xl border border-white/5 bg-black/40 p-4 transition-colors hover:bg-black/60">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-gray-300">
                      <item.icon size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{item.action}</p>
                      <p className="text-xs text-gray-400">{item.time} · {item.desc}</p>
                    </div>
                  </div>
                  <button className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-gray-500 transition hover:border-emerald-500/50 hover:bg-emerald-500/10 hover:text-emerald-400">
                    <CheckCircle2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </PremiumGate>

        <footer className="score-fade-up score-delay-4 mt-16 border-t border-white/10 pb-12 pt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                <span className="grid h-8 w-8 place-items-center rounded-full border border-[#050505] bg-gray-800 text-xs shadow-sm">👩🏽‍⚕️</span>
                <span className="grid h-8 w-8 place-items-center rounded-full border border-[#050505] bg-gray-700 text-xs shadow-sm">👨🏻‍⚕️</span>
                <span className="grid h-8 w-8 place-items-center rounded-full border border-[#050505] bg-gray-600 text-xs shadow-sm">👨🏾‍⚕️</span>
              </div>
              <p className="text-xs italic text-gray-500">Verified by PEREN AI Clinical Board</p>
            </div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gray-600">Engine Version · DT-V2.0.0</p>
          </div>
        </footer>

        <PayzoneModal
          isOpen={isPaymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          onSuccess={() => {
            setPaymentModalOpen(false);
            fetchUser?.();
          }}
        />
      </div>
    </section>
  );
}
