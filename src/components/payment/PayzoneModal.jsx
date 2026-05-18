import { useState } from "react";
import { CheckCircle2, Loader2, ShieldCheck, CreditCard, Lock, AlertCircle, ArrowLeft } from "lucide-react";
import client from "../../services/client";

export function PayzoneModal({ isOpen, onClose, onSuccess }) {
  const [step, setStep] = useState("offer"); // "offer", "checkout", "processing", "success", "error"
  const [offerCode, setOfferCode] = useState("premium_monthly");
  const [amount, setAmount] = useState(99);
  const [errorMessage, setErrorMessage] = useState("");

  // Card details state
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");

  const offers = [
    { 
      code: "premium_monthly", 
      label: "Premium Mensuel", 
      amount: 99, 
      blurb: "Idéal pour commencer avec les analyses préventives complètes.",
      highlight: "Basic"
    },
    { 
      code: "premium_quarterly", 
      label: "Premium Trimestriel", 
      amount: 279, 
      blurb: "Coût réduit avec une continuité sur 3 mois.",
      highlight: "Popular"
    },
  ];

  if (!isOpen) return null;

  const handleSelectOffer = (e) => {
    e.preventDefault();
    setStep("checkout");
  };

  const handleFormatCardNumber = (e) => {
    const value = e.target.value.replace(/\D/g, "").substring(0, 16);
    const formatted = value.match(/.{1,4}/g)?.join(" ") || "";
    setCardNumber(formatted);
  };

  const handleFormatExpiry = (e) => {
    const value = e.target.value.replace(/\D/g, "").substring(0, 4);
    if (value.length >= 3) {
      setCardExpiry(`${value.substring(0, 2)}/${value.substring(2, 4)}`);
    } else {
      setCardExpiry(value);
    }
  };

  const handleProcessPayment = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    
    // Basic validation
    if (cardNumber.replace(/\s/g, "").length < 15) {
      setErrorMessage("Numéro de carte invalide.");
      return;
    }
    if (cardExpiry.length < 5) {
      setErrorMessage("Date d'expiration invalide.");
      return;
    }
    if (cardCvc.length < 3) {
      setErrorMessage("CVC invalide.");
      return;
    }

    setStep("processing");

    try {
      // Simulate network latency and payment gateway processing
      await new Promise(resolve => setTimeout(resolve, 2500));

      // Specific error simulation based on fake card
      if (cardNumber.startsWith("4000 0000 0000 0002")) {
        throw new Error("Carte refusée par la banque (Fonds insuffisants).");
      }

      // 1. Get checkout session (Mock)
      const { data: session } = await client.post("/payments/checkout", { 
        plan_type: offerCode.includes("monthly") ? "monthly" : "yearly" 
      });

      // 2. Call Webhook directly to simulate the asynchronous success confirmation
      await client.post("/payments/webhook", {
        session_id: session.session_id
      });

      setStep("success");
      
      // Notify parent after a short "success" visibility
      setTimeout(() => {
        onSuccess();
      }, 1800);
      
    } catch (err) {
      setStep("error");
      setErrorMessage(err.response?.data?.detail || err.message || "Une erreur est survenue lors du paiement.");
    }
  };

  const renderOfferSelection = () => (
    <>
      <header className="mb-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-blue-400">
          <ShieldCheck size={12} /> Choix de l'offre
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight">Activer Premium</h2>
        <p className="mt-3 text-sm leading-relaxed text-[#9ca3af]">
          Débloquez la télémétrie continue, les tendances de vieillissement biologique et les actions cliniques.
        </p>
      </header>

      <form onSubmit={handleSelectOffer} className="space-y-4">
        <div className="grid gap-3">
          {offers.map((offer) => (
            <button
              key={offer.code}
              type="button"
              onClick={() => {
                setOfferCode(offer.code);
                setAmount(offer.amount);
              }}
              className={`relative w-full rounded-2xl border-2 px-5 py-4 text-left transition-all duration-300 ${
                offerCode === offer.code
                  ? "border-blue-500 bg-blue-500/10 shadow-[0_0_20px_rgba(59,130,246,0.1)]"
                  : "border-white/5 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05]"
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold">{offer.label}</p>
                <span className={`text-[0.6rem] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
                  offerCode === offer.code ? "bg-blue-500 text-white" : "bg-white/10 text-[#9ca3af]"
                }`}>
                  {offer.highlight}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#9ca3af]">{offer.blurb}</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-xl font-black">{offer.amount} DH</span>
                <span className="text-[0.6rem] font-medium text-[#6b7280]">/cycle</span>
              </div>
              {offerCode === offer.code && (
                <div className="absolute right-4 bottom-4 text-blue-500">
                  <CheckCircle2 size={18} />
                </div>
              )}
            </button>
          ))}
        </div>

        <button 
          type="submit" 
          className="group relative mt-4 w-full overflow-hidden rounded-2xl bg-white py-4 font-black text-black transition-all hover:bg-[#e2e8f0] active:scale-95"
        >
          <div className="relative z-10 flex items-center justify-center gap-3">
            <CreditCard size={18} />
            <span>Continuer vers le paiement</span>
          </div>
        </button>
      </form>
    </>
  );

  const renderCheckoutForm = () => (
    <div className="animate-in slide-in-from-right-4 duration-300">
      <header className="mb-6 relative">
        <button 
          onClick={() => setStep("offer")}
          className="absolute -left-2 -top-2 p-2 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="text-center">
          <h2 className="text-2xl font-extrabold tracking-tight">Paiement Sécurisé</h2>
          <p className="mt-1 text-sm text-[#9ca3af]">Montant à régler : <strong className="text-white">{amount} DH</strong></p>
        </div>
      </header>

      <form onSubmit={handleProcessPayment} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-300">Nom sur la carte</label>
          <input 
            type="text" 
            required 
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
            placeholder="Foulane Benfoulane"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 outline-none transition-all focus:border-blue-500/50 focus:bg-white/10"
          />
        </div>
        
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-300">Numéro de carte</label>
          <div className="relative">
            <input 
              type="text" 
              required 
              value={cardNumber}
              onChange={handleFormatCardNumber}
              placeholder="0000 0000 0000 0000"
              className="w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-4 py-3 text-white placeholder:text-slate-500 outline-none transition-all focus:border-blue-500/50 focus:bg-white/10 font-mono"
            />
            <CreditCard size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Expiration</label>
            <input 
              type="text" 
              required 
              value={cardExpiry}
              onChange={handleFormatExpiry}
              placeholder="MM/AA"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 outline-none transition-all focus:border-blue-500/50 focus:bg-white/10 font-mono"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">CVC</label>
            <div className="relative">
              <input 
                type="password" 
                required 
                maxLength={4}
                value={cardCvc}
                onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, ""))}
                placeholder="123"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 outline-none transition-all focus:border-blue-500/50 focus:bg-white/10 font-mono"
              />
              <Lock size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>
          </div>
        </div>

        <button 
          type="submit" 
          className="group relative mt-6 w-full overflow-hidden rounded-2xl bg-blue-600 py-4 font-bold text-white transition-all hover:bg-blue-500 active:scale-95 shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)]"
        >
          <div className="relative z-10 flex items-center justify-center gap-2">
            <Lock size={16} />
            <span>Payer {amount} DH</span>
          </div>
        </button>

        <p className="text-center text-[0.65rem] font-medium uppercase tracking-[0.14em] text-[#4b5563] mt-4 flex items-center justify-center gap-1">
          <ShieldCheck size={12} /> Traitement sécurisé SSL 256-bit
        </p>
      </form>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 transition-all duration-300">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#020617] p-8 text-white shadow-2xl ring-1 ring-white/10 animate-in zoom-in-95 duration-300">
        
        {step !== "processing" && step !== "success" && (
          <button 
            onClick={onClose}
            className="absolute right-6 top-6 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-slate-400 transition-all hover:bg-white/10 hover:text-white"
          >
            ✕
          </button>
        )}
        
        {step === "offer" && renderOfferSelection()}
        {step === "checkout" && renderCheckoutForm()}
        
        {step === "error" && (
          <div className="flex flex-col items-center py-8 text-center animate-in zoom-in-90 duration-300">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20 text-red-500">
              <AlertCircle size={32} />
            </div>
            <h2 className="text-2xl font-bold text-white">Paiement refusé</h2>
            <p className="mt-3 text-sm text-[#9ca3af]">{errorMessage}</p>
            <button 
              onClick={() => setStep("checkout")}
              className="mt-8 rounded-xl bg-white/10 px-6 py-3 text-sm font-semibold transition-colors hover:bg-white/20"
            >
              Réessayer
            </button>
          </div>
        )}

        {step === "processing" && (
          <div className="flex flex-col items-center py-12 text-center">
            <Loader2 size={48} className="animate-spin text-blue-500 mb-6" />
            <h2 className="text-2xl font-bold text-white">Authentification bancaire...</h2>
            <p className="mt-3 text-sm text-[#9ca3af]">Veuillez ne pas fermer cette fenêtre.</p>
          </div>
        )}

        {step === "success" && (
          <div className="flex flex-col items-center py-12 text-center animate-in zoom-in-90 duration-500">
            <div className="relative mb-6">
              <div className="absolute inset-0 animate-ping rounded-full bg-green-500/20" />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-green-500 text-white shadow-lg shadow-green-500/30">
                <CheckCircle2 size={40} />
              </div>
            </div>
            <h2 className="text-3xl font-black text-white">Paiement Réussi</h2>
            <p className="mt-4 max-w-[280px] text-[#9ca3af]">
              Vos accès premium ont été activés. Redirection vers votre tableau de bord...
            </p>
            <div className="mt-8 flex gap-1">
              <div className="h-1 w-8 rounded-full bg-green-500/30 overflow-hidden">
                <div className="h-full bg-green-500 animate-[progress_1.5s_ease-in-out_infinite]" />
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{`
        @keyframes progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
}
