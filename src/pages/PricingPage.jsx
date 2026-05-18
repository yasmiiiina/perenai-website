import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, CreditCard, Lock, ShieldCheck, CheckCircle2, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { paymentService } from '../services/services';

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState('yearly'); // 'monthly' | 'yearly'
  const [viewState, setViewState] = useState('pricing'); // 'pricing' | 'checkout' | 'success'
  const navigate = useNavigate();

  // Form State
  const [formData, setFormData] = useState({
    cardName: '',
    cardNumber: '',
    expiry: '',
    cvc: '',
    promoCode: ''
  });
  const [cardType, setCardType] = useState('unknown');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Prices
  const monthlyPrice = 49;
  const yearlyPrice = 39; // Per month
  const currentPrice = billingCycle === 'yearly' ? yearlyPrice : monthlyPrice;
  const totalDue = billingCycle === 'yearly' ? yearlyPrice * 12 : monthlyPrice;

  // Detect Card Type
  useEffect(() => {
    const num = formData.cardNumber.replace(/\s/g, '');
    if (num.startsWith('4')) setCardType('visa');
    else if (/^5[1-5]/.test(num)) setCardType('mastercard');
    else if (/^3[47]/.test(num)) setCardType('amex');
    else setCardType('unknown');
  }, [formData.cardNumber]);

  const handleInputChange = (e) => {
    let { name, value } = e.target;
    
    // Formatting
    if (name === 'cardNumber') {
      value = value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().substring(0, 19);
    }
    if (name === 'expiry') {
      value = value.replace(/\D/g, '');
      if (value.length > 2) value = `${value.substring(0, 2)}/${value.substring(2, 4)}`;
    }
    if (name === 'cvc') value = value.replace(/\D/g, '').substring(0, 4);

    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");
    try {
      // 1. Create Checkout Session
      const checkoutRes = await paymentService.createCheckoutSession({ plan_type: billingCycle });
      const sessionId = checkoutRes.data.session_id;

      // Simulate specific error based on test card
      if (formData.cardNumber.startsWith("4000 0000 0000 0002")) {
         throw new Error("Carte refusée par la banque (Fonds insuffisants).");
      }

      // 2. Simulate Webhook Call to upgrade user
      await paymentService.mockWebhook({ session_id: sessionId });

      setViewState('success');
    } catch (error) {
      console.error("Payment failed:", error);
      setErrorMessage(error.message || "Payment failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white flex flex-col font-sans overflow-hidden relative pt-20 pb-12 px-4">
      {/* Background Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-[400px] bg-brand-green/10 blur-[120px] rounded-full pointer-events-none"></div>
      
      <div className="max-w-6xl w-full mx-auto relative z-10 flex-1 flex flex-col">
        
        {viewState !== 'pricing' && (
          <button 
            onClick={() => setViewState('pricing')}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 self-start"
          >
            <ChevronLeft size={20} /> Back to Plans
          </button>
        )}

        <AnimatePresence mode="wait">
          {viewState === 'pricing' && (
            <motion.div
              key="pricing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.5 }}
              className="flex-1 flex flex-col items-center"
            >
              <div className="text-center mb-12">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Unlock Predictive Health</h1>
                <p className="text-gray-400 text-lg max-w-2xl mx-auto">Choose the plan that fits your needs. Upgrade to Premium for continuous monitoring and clinician insights.</p>
              </div>

              {/* Toggle */}
              <div className="flex items-center gap-4 bg-white/5 p-1 rounded-full border border-white/10 mb-12">
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${billingCycle === 'monthly' ? 'bg-[#1a1a1a] text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                  Monthly
                </button>
                <div className="relative">
                  <button
                    onClick={() => setBillingCycle('yearly')}
                    className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${billingCycle === 'yearly' ? 'bg-[#1a1a1a] text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                  >
                    Yearly
                  </button>
                  {/* Badge */}
                  <div className="absolute -top-3 -right-6 bg-brand-green/20 border border-brand-green/50 text-brand-green text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                    2 Months Free
                  </div>
                </div>
              </div>

              {/* Cards Grid */}
              <div className="grid md:grid-cols-2 gap-8 w-full max-w-4xl">
                {/* Basic Plan */}
                <div className="bg-[#1a1a1a]/40 backdrop-blur-md rounded-3xl border border-white/10 p-8 flex flex-col">
                  <h3 className="text-xl font-semibold text-gray-300 mb-2">Basic</h3>
                  <div className="flex items-baseline gap-1 mb-6">
                    <span className="text-4xl font-bold">Free</span>
                  </div>
                  <p className="text-gray-400 text-sm mb-8">Essential tools for baseline mapping.</p>
                  
                  <ul className="space-y-4 mb-8 flex-1 text-sm text-gray-300">
                    <li className="flex items-center gap-3"><Check size={16} className="text-gray-500" /> Digital Twin Setup</li>
                    <li className="flex items-center gap-3"><Check size={16} className="text-gray-500" /> 1 Monthly Face Scan</li>
                    <li className="flex items-center gap-3"><Check size={16} className="text-gray-500" /> Basic Insights</li>
                  </ul>
                  
                  <button className="w-full py-3 rounded-xl border border-white/20 text-white hover:bg-white/5 transition-colors font-medium">
                    Current Plan
                  </button>
                </div>

                {/* Premium Plan */}
                <div className="bg-[#1a1a1a]/80 backdrop-blur-xl rounded-3xl border border-brand-green/40 p-8 flex flex-col relative shadow-[0_0_30px_rgba(34,197,94,0.1)] overflow-hidden group">
                  {/* Glow effect on hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-brand-green/0 to-brand-blue/0 group-hover:from-brand-green/10 group-hover:to-brand-blue/10 transition-colors duration-500 rounded-3xl pointer-events-none"></div>

                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-brand-blue to-brand-green"></div>
                  
                  <h3 className="text-xl font-semibold text-white mb-2 flex items-center gap-2">
                    Premium <ShieldCheck size={18} className="text-brand-green" />
                  </h3>
                  <div className="flex items-baseline gap-1 mb-6">
                    <span className="text-4xl font-bold">${currentPrice}</span>
                    <span className="text-gray-400 text-sm">/mo</span>
                  </div>
                  <p className="text-gray-400 text-sm mb-8">Advanced telemetry and continuous tracking.</p>
                  
                  <ul className="space-y-4 mb-8 flex-1 text-sm text-white">
                    <li className="flex items-center gap-3"><Check size={16} className="text-brand-green" /> Unlimited Face Scans</li>
                    <li className="flex items-center gap-3"><Check size={16} className="text-brand-green" /> PDF Export & Reports</li>
                    <li className="flex items-center gap-3"><Check size={16} className="text-brand-green" /> Historical Data Tracking</li>
                    <li className="flex items-center gap-3"><Check size={16} className="text-brand-green" /> AI Stress Analysis</li>
                    <li className="flex items-center gap-3"><Check size={16} className="text-brand-green" /> Wearable Integration</li>
                  </ul>
                  
                  <button 
                    onClick={() => setViewState('checkout')}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-blue to-brand-green text-white font-medium hover:shadow-[0_0_20px_rgba(34,197,94,0.3)] transition-shadow relative z-10"
                  >
                    Get Premium Access
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {viewState === 'checkout' && (
            <motion.div
              key="checkout"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5 }}
              className="flex-1 w-full max-w-5xl mx-auto flex flex-col lg:flex-row gap-8 lg:gap-16"
            >
              {/* Left Side: Payment Form */}
              <div className="flex-1">
                <h2 className="text-3xl font-bold mb-6">Secure Checkout</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                  
                  {/* Name Input */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Cardholder Name</label>
                    <input 
                      type="text" 
                      name="cardName"
                      required
                      value={formData.cardName}
                      onChange={handleInputChange}
                      className="w-full bg-[#1a1a1a]/60 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-green/50 focus:ring-1 focus:ring-brand-green/50 transition-colors"
                      placeholder="Jane Doe"
                    />
                  </div>

                  {/* Card Number Input */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Card Number</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        name="cardNumber"
                        required
                        value={formData.cardNumber}
                        onChange={handleInputChange}
                        className="w-full bg-[#1a1a1a]/60 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-brand-green/50 focus:ring-1 focus:ring-brand-green/50 transition-colors"
                        placeholder="0000 0000 0000 0000"
                      />
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                        {cardType === 'visa' ? (
                          <span className="font-bold text-blue-500 italic">VISA</span>
                        ) : cardType === 'mastercard' ? (
                          <div className="flex"><div className="w-4 h-4 bg-red-500 rounded-full opacity-80"></div><div className="w-4 h-4 bg-orange-500 rounded-full -ml-2 opacity-80"></div></div>
                        ) : (
                          <CreditCard size={20} />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expiry & CVC */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-300">Expiry Date</label>
                      <input 
                        type="text" 
                        name="expiry"
                        required
                        value={formData.expiry}
                        onChange={handleInputChange}
                        className="w-full bg-[#1a1a1a]/60 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-green/50 transition-colors"
                        placeholder="MM/YY"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-300">CVC</label>
                      <input 
                        type="text" 
                        name="cvc"
                        required
                        value={formData.cvc}
                        onChange={handleInputChange}
                        className="w-full bg-[#1a1a1a]/60 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-green/50 transition-colors"
                        placeholder="123"
                      />
                    </div>
                  </div>

                  {/* Trust Signals */}
                  <div className="flex items-center gap-6 mt-8 pt-6 border-t border-white/10">
                    <div className="flex items-center gap-2 text-gray-400 text-xs font-medium">
                      <Lock size={14} className="text-brand-green" />
                      Secure SSL Encryption
                    </div>
                    <div className="flex items-center gap-2 text-gray-400 text-xs font-medium">
                      <ShieldCheck size={14} className="text-brand-blue" />
                      PCI Compliant
                    </div>
                  </div>

                  {errorMessage && (
                    <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                      {errorMessage}
                    </div>
                  )}

                  <button 
                    type="submit" 
                    disabled={isSubmitting || !formData.cardNumber || !formData.expiry || !formData.cvc}
                    className="w-full py-4 mt-8 rounded-xl bg-gradient-to-r from-brand-blue to-brand-green text-white font-bold hover:shadow-[0_0_20px_rgba(34,197,94,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center h-14"
                  >
                    {isSubmitting ? (
                      <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      `Pay $${totalDue}`
                    )}
                  </button>
                </form>
              </div>

              {/* Right Side: Order Summary */}
              <div className="w-full lg:w-[400px]">
                <div className="bg-[#1a1a1a]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 lg:p-8 sticky top-24">
                  <h3 className="text-xl font-semibold mb-6">Order Summary</h3>
                  
                  <div className="flex justify-between items-center mb-4 text-sm">
                    <span className="text-gray-300">PEREN AI Premium</span>
                    <span className="text-white font-medium">${currentPrice}/mo</span>
                  </div>
                  
                  <div className="flex justify-between items-center mb-6 text-sm">
                    <span className="text-gray-300">Billing Cycle</span>
                    <span className="text-white font-medium capitalize">{billingCycle}</span>
                  </div>

                  {billingCycle === 'yearly' && (
                    <div className="flex justify-between items-center mb-6 text-sm text-brand-green">
                      <span>Annual Discount applied</span>
                      <span>-$120.00</span>
                    </div>
                  )}

                  <div className="border-t border-white/10 pt-6 mb-6">
                    <div className="flex justify-between items-end">
                      <span className="text-gray-300">Total Due Today</span>
                      <span className="text-3xl font-bold">${totalDue}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-400">Promo Code</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        name="promoCode"
                        value={formData.promoCode}
                        onChange={handleInputChange}
                        className="flex-1 bg-[#0d0d0d] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-green/50"
                        placeholder="Optional"
                      />
                      <button type="button" className="px-4 py-2 bg-white/10 rounded-lg text-sm font-medium hover:bg-white/20 transition-colors">
                        Apply
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {viewState === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex-1 flex flex-col items-center justify-center py-20"
            >
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.2 }}
                className="w-24 h-24 bg-brand-green/20 rounded-full flex items-center justify-center mb-8 relative"
              >
                <div className="absolute inset-0 bg-brand-green/20 rounded-full animate-ping"></div>
                <CheckCircle2 size={48} className="text-brand-green" />
              </motion.div>
              
              <motion.h2 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-4xl font-bold mb-4"
              >
                Welcome to Premium!
              </motion.h2>
              
              <motion.p 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="text-gray-400 text-lg mb-10 text-center max-w-md"
              >
                Your payment was successful. Your account has been upgraded and you now have access to all advanced features.
              </motion.p>
              
              <motion.button 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                onClick={() => navigate('/dashboard')}
                className="px-8 py-4 rounded-xl bg-white text-black font-bold hover:bg-gray-200 transition-colors"
              >
                Go to Dashboard
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
