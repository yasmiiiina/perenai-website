import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const ScanComponent = () => {
    const [isAcquiring, setIsAcquiring] = useState(false);
    const [progress, setProgress] = useState(0);
    const [metrics, setMetrics] = useState({
        hr: 0,
        hrv: 0,
        rr: 0,
        stress: 'Calcul...',
        stress_idx: 0
    });
    const [scanId, setScanId] = useState(null);
    const [error, setError] = useState(null);
    
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const sseRef = useRef(null);
    
    // API Endpoints
    const FLASK_URL = 'http://localhost:5000';
    const NODE_URL = 'http://localhost:5001';

    useEffect(() => {
        return () => {
            stopScan();
            if (sseRef.current) sseRef.current.close();
        };
    }, []);

    const startScan = async () => {
        try {
            setError(null);
            setIsAcquiring(true);
            setProgress(0);
            
            // 1. Access Webcam
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'user', width: 1280, height: 720 },
                audio: false 
            });
            streamRef.current = stream;
            if (videoRef.current) videoRef.current.srcObject = stream;

            // 2. Start SSE Listener for real-time metrics
            if (sseRef.current) sseRef.current.close();
            sseRef.current = new EventSource(`${FLASK_URL}/metrics_sse`);
            
            sseRef.current.onmessage = (event) => {
                const data = JSON.parse(event.data);
                setMetrics(prev => ({
                    ...prev,
                    hr: data.hr,
                    hrv: data.hrv,
                    rr: data.rr,
                    stress: data.stress,
                    stress_idx: data.stress_idx
                }));
            };

            // 3. Simulate Acquisition Progress (20 seconds)
            let currentProgress = 0;
            const interval = setInterval(() => {
                currentProgress += 5;
                setProgress(currentProgress);
                if (currentProgress >= 100) {
                    clearInterval(interval);
                    finalizeScan();
                }
            }, 1000);

        } catch (err) {
            setError("Impossible d'accéder à la caméra. Vérifiez les permissions.");
            setIsAcquiring(false);
        }
    };

    const stopScan = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }
        setIsAcquiring(false);
    };

    const finalizeScan = async () => {
        try {
            // Trigger Flask to process and forward results to Node.js
            const response = await axios.post(`${FLASK_URL}/process_scan`, {
                // In a real scenario, we might send a final frame or a signal
            });
            
            if (response.data.status === 'success') {
                setScanId(response.data.scan_id);
            }
            
            stopScan();
        } catch (err) {
            setError("Erreur lors de la finalisation du scan.");
            stopScan();
        }
    };

    return (
        <div className="flex flex-col items-center justify-center p-6 bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl max-w-4xl mx-auto my-10">
            <div className="w-full flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-3xl font-bold text-white tracking-tight">Analyse Biométrique</h2>
                    <p className="text-slate-400">Scanner facial rPPG temps réel</p>
                </div>
                <div className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest ${isAcquiring ? 'bg-amber-500/20 text-amber-500 animate-pulse' : 'bg-emerald-500/20 text-emerald-500'}`}>
                    {isAcquiring ? 'Acquisition en cours' : 'Système Prêt'}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
                {/* Video Stream Container */}
                <div className="relative aspect-video bg-black rounded-xl overflow-hidden border border-slate-700">
                    {isAcquiring ? (
                        <img 
                            src={`${FLASK_URL}/video_feed`} 
                            alt="Processed Stream" 
                            className="w-full h-full object-cover mirror"
                            style={{ transform: 'scaleX(-1)' }}
                        />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-500">
                            <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                            <button 
                                onClick={startScan}
                                className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition-all shadow-lg shadow-indigo-500/25"
                            >
                                Démarrer le Scan
                            </button>
                        </div>
                    )}
                    
                    {isAcquiring && (
                        <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-800">
                            <div 
                                className="h-full bg-indigo-500 transition-all duration-1000 ease-linear"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    )}
                </div>

                {/* Metrics Panel */}
                <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-2 gap-4">
                        <MetricCard label="Fréquence Cardiaque" value={metrics.hr} unit="BPM" icon="💓" color="text-rose-500" />
                        <MetricCard label="Stress Index" value={metrics.stress_idx} unit="/100" icon="📊" color="text-amber-500" />
                        <MetricCard label="Variabilité (HRV)" value={metrics.hrv} unit="ms" icon="📈" color="text-sky-500" />
                        <MetricCard label="Resp. Rate" value={metrics.rr} unit="RPM" icon="🫁" color="text-emerald-500" />
                    </div>
                    
                    <div className="mt-4 p-4 bg-slate-800/50 rounded-xl border border-slate-700">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-medium text-slate-400">État Émotionnel</span>
                            <span className="px-2 py-1 bg-slate-700 rounded text-xs text-white uppercase">{metrics.stress}</span>
                        </div>
                        <div className="h-2 w-full bg-slate-700 rounded-full overflow-hidden">
                            <div 
                                className={`h-full transition-all duration-500 ${metrics.stress_idx > 70 ? 'bg-rose-500' : metrics.stress_idx > 40 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                style={{ width: `${metrics.stress_idx}%` }}
                            />
                        </div>
                    </div>
                    
                    {scanId && (
                        <div className="mt-auto p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white">✓</div>
                            <div>
                                <div className="text-xs text-emerald-500 font-bold uppercase">Scan Terminé</div>
                                <div className="text-sm text-white">ID: {scanId}</div>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="mt-auto p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 text-sm">
                            ⚠️ {error}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const MetricCard = ({ label, value, unit, icon, color }) => (
    <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700 hover:border-slate-600 transition-colors">
        <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</span>
            <span className="text-xl">{icon}</span>
        </div>
        <div className="flex items-baseline gap-2">
            <span className={`text-2xl font-bold ${color}`}>{value || '--'}</span>
            <span className="text-xs text-slate-500">{unit}</span>
        </div>
    </div>
);

export default ScanComponent;
