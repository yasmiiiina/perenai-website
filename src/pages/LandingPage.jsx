import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity, Dna, FlaskConical, ShieldCheck, Watch, X, Camera, Upload, CheckCircle2, Loader2 } from "lucide-react";

export default function LandingPage() {
  const navigate = useNavigate();
  const [activeModal, setActiveModal] = useState(null);
  const [wearableState, setWearableState] = useState("idle"); // idle, connecting, connected
  const [scanState, setScanState] = useState("idle"); // idle, scanning, complete
  const [uploadState, setUploadState] = useState("idle"); // idle, uploading, complete
  const fileInputRef = useRef(null);

  const features = [
    {
      id: "wearables",
      title: "Wearables Integration",
      description: "Sync heart rate, recovery, and sleep telemetry continuously from your connected devices.",
      icon: Watch,
      cta: wearableState === "connected" ? "Telemetry active" : "Connect telemetry",
      action: () => setActiveModal("wearables"),
    },
    {
      id: "face-scan",
      title: "Face Scan (rPPG)",
      description: "Capture non-invasive physiological signals in seconds to enrich your digital twin in real time.",
      icon: Activity,
      cta: "Run face scan",
      action: () => setActiveModal("face-scan"),
    },
    {
      id: "blood-test",
      title: "Blood Test Import",
      description: "Calibrate predictive precision with clinically validated biomarkers from your lab reports.",
      icon: FlaskConical,
      cta: uploadState === "complete" ? "Biomarkers imported" : "Import biomarkers",
      action: () => setActiveModal("blood-test"),
    },
  ];

  const handleConnectWearable = () => {
    setWearableState("connecting");
    setTimeout(() => setWearableState("connected"), 2000);
  };

  const handleRunScan = () => {
    setScanState("scanning");
    setTimeout(() => setScanState("complete"), 3500);
  };

  const handleFileUpload = (e) => {
    if (e.target.files.length > 0) {
      setUploadState("uploading");
      setTimeout(() => setUploadState("complete"), 2500);
    }
  };

  const closeModal = () => {
    setActiveModal(null);
    if (scanState === "complete") setScanState("idle");
    // We keep connected/complete states for the other modules as visual feedback
  };

  return (
    <div className="w-full bg-[var(--color-page-bg)] text-[var(--color-page-text)] selection:bg-blue-500/30">
      <section className="relative overflow-hidden px-4 py-20 md:px-8 md:py-28">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.28),transparent_66%)] blur-3xl" />
        <div className="mx-auto max-w-6xl">
          <p className="mb-5 inline-flex animate-pulse items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[#9fb7ff]">
            <ShieldCheck size={14} /> Preventive intelligence platform
          </p>
          <h1 className="max-w-4xl text-4xl font-extrabold leading-tight tracking-tight text-white md:text-6xl">
            Build your digital twin and unlock preventive health decisions with clinical-grade clarity.
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-[#9ca3af] md:text-xl">
            PEREN AI continuously fuses physiology, biomarkers, and behavior into one predictive layer so your care decisions become earlier, smarter, and measurable.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button 
              onClick={() => setActiveModal("initialization")}
              className="group relative flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7da7ff] to-[#4f79d9] px-7 py-3 text-sm font-bold text-white shadow-[0_14px_28px_rgba(59,130,246,0.32)] transition hover:-translate-y-0.5 active:scale-95"
            >
              Start system initialization
              <div className="absolute inset-0 rounded-full bg-white/20 opacity-0 transition group-hover:opacity-100" />
            </button>
            <button 
              onClick={() => navigate("/score-dashboard")}
              className="rounded-full border border-white/20 bg-white/5 px-7 py-3 text-sm font-semibold text-[#d1d5db] transition hover:bg-white/10 active:bg-white/20"
            >
              View score experience
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-20 md:px-8">
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_22px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl md:p-8">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#7da7ff]/30 bg-[#7da7ff]/10 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#9fb7ff]">
            <Dna size={14} /> Twin Protocol
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">Three synchronized modules power your preventive roadmap</h2>
          <p className="mt-3 max-w-3xl text-[#9ca3af]">
            Start with your baseline profile, calibrate with biomarkers, then unlock continuous telemetry. Each module sharpens your predictive accuracy.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article 
                key={feature.title} 
                onClick={feature.action}
                className="group cursor-pointer rounded-3xl border border-white/10 bg-white/[0.025] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_20px_45px_rgba(2,6,23,0.55)] backdrop-blur-xl transition hover:border-[#7da7ff]/40 hover:bg-white/[0.05]"
              >
                <div className="mb-5 grid h-12 w-12 place-items-center rounded-xl border border-white/10 bg-[#030712] text-[#8ab4ff] transition group-hover:scale-110 group-hover:bg-[#0a0f1d] group-hover:text-white">
                  <Icon size={20} />
                </div>
                <h3 className="text-xl font-bold text-white transition group-hover:text-[#8ab4ff]">{feature.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#9ca3af]">{feature.description}</p>
                <div className="mt-6 flex items-center justify-between text-sm">
                  <span className="uppercase tracking-[0.14em] text-[#6b7280]">Module</span>
                  <span className={`font-semibold transition ${feature.id === 'wearables' && wearableState === 'connected' ? 'text-green-400' : 'text-[#dbeafe] group-hover:translate-x-1'}`}>
                    {feature.cta} {feature.id === 'wearables' && wearableState === 'connected' && '✓'}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-t-[2.5rem] border-t border-white/10 bg-[#02050d] px-4 py-20 text-center md:px-8">
        <h2 className="text-3xl font-bold text-white md:text-4xl">From assessment to action, in one preventive stack</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-[#9ca3af]">
          Join PEREN AI and activate a continuously learning health twin designed to reduce risk before symptoms escalate.
        </p>
        <Link
          to="/login"
          className="mt-8 inline-flex rounded-full bg-gradient-to-r from-[#7da7ff] to-[#4f79d9] px-8 py-4 text-lg font-bold text-white shadow-[0_14px_28px_rgba(59,130,246,0.28)] transition hover:-translate-y-1 hover:shadow-blue-500/20 active:scale-95"
        >
          Launch my digital twin
        </Link>
        <p className="mt-8 text-sm text-[#64748b]">
          +300 partner labs • Medical governance board • Secure-by-design data controls
        </p>
      </section>

      {/* Modals */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-[#030712] p-8 shadow-2xl animate-in zoom-in-95 duration-300">
            <button 
              onClick={closeModal}
              className="absolute right-6 top-6 rounded-full bg-white/5 p-2 text-[#9ca3af] transition hover:bg-white/10 hover:text-white"
            >
              <X size={20} />
            </button>

            {activeModal === "wearables" && (
              <div className="text-center">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">
                  <Watch size={32} />
                </div>
                <h2 className="text-2xl font-bold text-white">Connect Telemetry</h2>
                <p className="mt-3 text-[#9ca3af]">Sync your health data from Apple Health, Oura, or Garmin.</p>
                
                <div className="mt-8 space-y-4">
                  {wearableState === "idle" && (
                    <button 
                      onClick={handleConnectWearable}
                      className="w-full rounded-2xl bg-blue-600 py-4 font-bold text-white transition hover:bg-blue-500 active:scale-95"
                    >
                      Authenticate Devices
                    </button>
                  )}
                  {wearableState === "connecting" && (
                    <div className="flex flex-col items-center py-4">
                      <Loader2 className="animate-spin text-blue-400" size={32} />
                      <p className="mt-4 font-medium text-white">Establishing secure link...</p>
                    </div>
                  )}
                  {wearableState === "connected" && (
                    <div className="flex flex-col items-center rounded-2xl bg-green-500/10 py-6 text-green-400">
                      <CheckCircle2 size={40} />
                      <p className="mt-4 font-bold">Devices Linked Successfully</p>
                      <button 
                        onClick={closeModal}
                        className="mt-6 text-sm font-semibold text-[#9ca3af] hover:text-white"
                      >
                        Back to Protocol
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeModal === "face-scan" && (
              <div className="text-center">
                <h2 className="text-2xl font-bold text-white">Biological Face Scan</h2>
                <p className="mt-2 text-[#9ca3af]">Align your face within the frame to capture rPPG signals.</p>
                
                <div className="relative mt-8 aspect-square overflow-hidden rounded-3xl bg-black ring-1 ring-white/10">
                  {scanState === "idle" && (
                    <div className="flex h-full flex-col items-center justify-center gap-4 text-[#4b5563]">
                      <Camera size={48} strokeWidth={1} />
                      <button 
                        onClick={handleRunScan}
                        className="rounded-full bg-white/10 px-6 py-2 text-sm font-bold text-white hover:bg-white/20"
                      >
                        Enable Camera
                      </button>
                    </div>
                  )}
                  {scanState === "scanning" && (
                    <div className="relative h-full w-full">
                      <div className="absolute inset-0 flex items-center justify-center opacity-20">
                        <div className="h-4/5 w-4/5 rounded-[40%] border-2 border-blue-400" />
                      </div>
                      <div className="absolute top-0 h-1 w-full animate-scan-line bg-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
                      <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">Scanning Vitals...</p>
                      </div>
                    </div>
                  )}
                  {scanState === "complete" && (
                    <div className="flex h-full flex-col items-center justify-center gap-2 bg-green-500/5 p-6">
                      <CheckCircle2 size={48} className="text-green-400" />
                      <p className="mt-2 text-lg font-bold text-white">Scan Complete</p>
                      <div className="mt-4 grid w-full grid-cols-2 gap-3">
                        <div className="rounded-xl bg-white/5 p-3 text-left">
                          <p className="text-[0.6rem] uppercase tracking-wider text-[#9ca3af]">HRV</p>
                          <p className="text-lg font-bold text-white">64 ms</p>
                        </div>
                        <div className="rounded-xl bg-white/5 p-3 text-left">
                          <p className="text-[0.6rem] uppercase tracking-wider text-[#9ca3af]">Stress</p>
                          <p className="text-lg font-bold text-white">Low</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-8 flex justify-center">
                  <button 
                    onClick={closeModal}
                    className="text-sm font-semibold text-[#6b7280] hover:text-white"
                  >
                    Close module
                  </button>
                </div>
              </div>
            )}

            {activeModal === "blood-test" && (
              <div className="text-center">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-500/10 text-purple-400">
                  <FlaskConical size={32} />
                </div>
                <h2 className="text-2xl font-bold text-white">Import Biomarkers</h2>
                <p className="mt-3 text-[#9ca3af]">Upload your lab results (PDF or JSON) to calibrate your twin.</p>
                
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={handleFileUpload}
                  accept=".pdf,.json"
                />

                <div className="mt-8">
                  {uploadState === "idle" && (
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="group flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-white/10 bg-white/5 py-10 transition hover:border-purple-500/40 hover:bg-white/[0.08]"
                    >
                      <Upload size={24} className="text-[#9ca3af] transition group-hover:text-purple-400" />
                      <span className="font-bold text-white">Select Lab Report</span>
                    </button>
                  )}
                  {uploadState === "uploading" && (
                    <div className="py-6">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div className="h-full animate-progress bg-purple-500" />
                      </div>
                      <p className="mt-4 font-medium text-white">Analyzing biomarkers...</p>
                    </div>
                  )}
                  {uploadState === "complete" && (
                    <div className="flex flex-col items-center rounded-2xl bg-green-500/10 py-8 text-green-400">
                      <CheckCircle2 size={40} />
                      <p className="mt-4 font-bold uppercase tracking-widest text-xs">Calibration Successful</p>
                      <p className="mt-2 text-sm text-[#9ca3af]">14 biomarkers extracted and linked.</p>
                      <button 
                        onClick={closeModal}
                        className="mt-6 rounded-xl bg-white/10 px-6 py-2 text-xs font-bold text-white hover:bg-white/20"
                      >
                        Confirm
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeModal === "initialization" && (
              <div className="text-center">
                <div className="mb-8 flex justify-center">
                  <div className="relative">
                    <div className="absolute inset-0 animate-ping rounded-full bg-blue-500/20" />
                    <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/30">
                      <Dna size={40} />
                    </div>
                  </div>
                </div>
                <h2 className="text-3xl font-extrabold text-white">System Initialization</h2>
                <p className="mt-4 leading-relaxed text-[#9ca3af]">
                  Setting up your preventive neural network. This will configure your personal data vault and initialize the predictive twin layers.
                </p>
                <div className="mt-10 flex flex-col gap-3">
                  <button 
                    onClick={() => navigate("/login")}
                    className="w-full rounded-2xl bg-white py-4 font-bold text-black transition hover:bg-[#e2e8f0] active:scale-95"
                  >
                    Proceed to Authentication
                  </button>
                  <button 
                    onClick={closeModal}
                    className="py-2 text-sm font-semibold text-[#64748b] hover:text-white"
                  >
                    Cancel initialization
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Custom Animations for the interactive elements */}
      <style>{`
        @keyframes scan-line {
          0% { top: 0; }
          100% { top: 100%; }
        }
        @keyframes progress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        .animate-scan-line {
          animation: scan-line 2s ease-in-out infinite alternate;
        }
        .animate-progress {
          animation: progress 2.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
