import React, { useContext, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, X } from 'lucide-react';
import { GameContext } from '../App';

const playSuccessSound = () => {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioContext();

        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
        osc.frequency.exponentialRampToValueAtTime(1318.51, ctx.currentTime + 0.1); // E6

        gainNode.gain.setValueAtTime(0, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.5);
    } catch (e) {
        console.log("AudioContext not supported");
    }
};

const ACHIEVEMENT_LIST = [
    {
        id: 'carotte',
        title: "Une carotte mon lapin ?",
        description: "Obtenu en cliquant sur les drôles de têtes à gauche de l'écran d'accueil.",
        hint: "Tu as essayé de cliquer sur ta tête ?",
        icon: "🐰"
    },
    {
        id: 'memoryClicks',
        title: "Bon c'est long la...",
        description: "Obtenu en cliquant 30 fois sur les cartes du Memory.",
        hint: "Acharnes-toi sur les cartes du Memory, même si ça ne sert à rien.",
        icon: "⏱️"
    },
    {
        id: 'cemantixHomme',
        title: "Non ce n'est pas le vrai jeu",
        description: "Obtenu en tapant 'homme' dans le Cémantix...",
        hint: "Le premier mot que tu tapes toujours au Cemantix ?",
        icon: "🕵️"
    },
    {
        id: 'poussin',
        title: "Le poussin de TikTok",
        description: "Obtenu en cliquant sur le poussin caché tout en bas du site !",
        hint: "Devine qui à pris son bain sans autorisation ?",
        icon: "🐥"
    },
    {
        id: 'dj',
        title: "DJ de la soirée",
        description: "Obtenu en jouant avec la musique de l'accueil.",
        hint: "Elle est chiante la musique de l'accueil, non ?",
        icon: "🎧"
    }
];

export default function Achievements() {
    const { achievements } = useContext(GameContext);
    const [isOpen, setIsOpen] = useState(false);
    const [isVideoOpen, setIsVideoOpen] = useState(false);
    const [toastQueue, setToastQueue] = useState([]);
    const prevAchievements = useRef(achievements);

    useEffect(() => {
        const newUnlocks = Object.keys(achievements).filter(k => achievements[k] && !prevAchievements.current[k]);

        if (newUnlocks.length > 0) {
            newUnlocks.forEach(key => {
                const achDef = ACHIEVEMENT_LIST.find(a => a.id === key);
                if (achDef) {
                    setToastQueue(prev => [...prev, { ...achDef, _toastId: Date.now() + Math.random() }]);
                    playSuccessSound();
                }
            });
        }
        prevAchievements.current = achievements;
    }, [achievements]);

    // Auto-remove toasts
    useEffect(() => {
        if (toastQueue.length > 0) {
            const timer = setTimeout(() => {
                setToastQueue(prev => prev.slice(1));
            }, 4000); // 4 seconds
            return () => clearTimeout(timer);
        }
    }, [toastQueue]);

    // Count unlocked
    const unlockedCount = Object.values(achievements).filter(Boolean).length;
    const allUnlocked = unlockedCount === 5;

    return (
        <>
            {/* Floating Trigger Button */}
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-4 right-4 z-50 bg-white border border-slate-200 shadow-lg p-3 rounded-full hover:scale-110 transition flex items-center justify-center group"
            >
                <Trophy size={24} className={unlockedCount > 0 ? 'text-yellow-500' : 'text-slate-400'} />
                {unlockedCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                        {unlockedCount}
                    </span>
                )}
            </button>

            {/* Modal */}
            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                        />

                        {/* Modal Content */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]"
                        >
                            {/* Header */}
                            <div className="bg-gradient-to-r from-yellow-500 to-amber-500 p-4 shrink-0 text-white text-center relative flex items-center justify-center gap-3">
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 rounded-full p-1 transition"
                                >
                                    <X size={20} />
                                </button>
                                <Trophy size={28} className="opacity-90" />
                                <div>
                                    <h2 className="text-xl font-black tracking-tight leading-none mb-1 mt-1">Succès Cachés</h2>
                                    <p className="text-yellow-100 text-xs font-medium">
                                        {unlockedCount} / 5 débloqués
                                    </p>
                                </div>
                            </div>

                            {/* List with scroll if needed */}
                            <div className="p-4 sm:p-6 space-y-3 overflow-y-auto">
                                {/* Achievements Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {ACHIEVEMENT_LIST.map((ach) => {
                                        const isUnlocked = achievements[ach.id];
                                        return (
                                            <div
                                                key={ach.id}
                                                className={`flex items-start p-3 rounded-xl border-2 transition-all ${isUnlocked
                                                    ? 'bg-yellow-50/50 border-yellow-200 shadow-sm'
                                                    : 'bg-slate-50 border-slate-100 grayscale opacity-60'
                                                    }`}
                                            >
                                                <div className="text-2xl mr-3 filter drop-shadow-sm flex items-center h-full">
                                                    {isUnlocked ? ach.icon : "❓"}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h3 className={`font-bold text-sm leading-tight mb-0.5 mt-0.5 truncate ${isUnlocked ? 'text-slate-800' : 'text-slate-500'}`}>
                                                        {isUnlocked ? ach.title : "Succès Secret"}
                                                    </h3>
                                                    <p className="text-[11px] leading-snug text-slate-500 line-clamp-2">
                                                        {isUnlocked ? ach.description : <span className="italic text-slate-400">💡 {ach.hint}</span>}
                                                    </p>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>

                                {allUnlocked && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="text-center bg-blue-50 text-blue-700 p-4 rounded-xl border border-blue-100 text-sm font-semibold"
                                    >
                                        J'espère que tu as trouvé tous les succès sans mon aide 😌
                                    </motion.div>
                                )}

                                {/* Special Ultimate Reward */}
                                <div className={`flex items-center p-3 sm:p-4 rounded-xl border-2 transition-all mt-4 ${allUnlocked ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-300 shadow-md' : 'bg-slate-50 border-slate-200 grayscale opacity-60'}`}>
                                    <div className="text-3xl sm:text-4xl mr-4 filter drop-shadow-sm">
                                        🎁
                                    </div>
                                    <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div>
                                            <h3 className={`font-bold text-base sm:text-lg leading-tight mb-0.5 ${allUnlocked ? 'text-blue-800' : 'text-slate-500'}`}>
                                                La Surprise Secrète
                                            </h3>
                                            <p className="text-xs sm:text-sm text-slate-500">
                                                {allUnlocked ? "Tu as tout trouvé ! Voici ta surprise en vidéo." : <span className="italic text-slate-400">Débloque tous les succès pour pouvoir la visionner...</span>}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => {
                                                if (allUnlocked) {
                                                    setIsVideoOpen(true);
                                                }
                                            }}
                                            disabled={!allUnlocked}
                                            className={`whitespace-nowrap inline-flex justify-center px-4 py-2 font-bold text-sm rounded-lg transition-all ${allUnlocked ? 'bg-blue-600 text-white hover:bg-blue-700 hover:scale-105 active:scale-95 shadow-sm cursor-pointer' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
                                        >
                                            {allUnlocked ? "Regarder la Vidéo" : "🔒 Accès bloqué"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Video Modal */}
            <AnimatePresence>
                {isVideoOpen && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsVideoOpen(false)}
                            className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
                        />

                        {/* Video Content */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-black border border-slate-800 rounded-3xl shadow-2xl w-full max-w-4xl relative z-10 overflow-hidden flex flex-col"
                        >
                            {/* Close Button overlayed on top right */}
                            <button
                                onClick={() => setIsVideoOpen(false)}
                                className="absolute top-4 right-4 z-20 bg-black/60 hover:bg-black/80 text-white rounded-full p-2 transition-all hover:scale-105 cursor-pointer"
                            >
                                <X size={24} />
                            </button>

                            {/* Responsive Video Container */}
                            <div className="aspect-video w-full">
                                <iframe
                                    className="w-full h-full"
                                    src="https://www.youtube.com/embed/A_mvCwNsQJE?autoplay=1"
                                    title="Secret Video"
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    allowFullScreen
                                ></iframe>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Toasts Notifications */}
            <div className="fixed top-4 right-4 z-[150] flex flex-col space-y-3 pointer-events-none">
                <AnimatePresence>
                    {toastQueue.map(toast => (
                        <motion.div
                            key={toast._toastId}
                            initial={{ opacity: 0, x: 50, scale: 0.9 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 50, scale: 0.9 }}
                            className="bg-white border-2 border-yellow-400 shadow-xl rounded-2xl p-4 flex items-start space-x-4 max-w-[320px] pointer-events-auto"
                        >
                            <div className="text-3xl bg-yellow-100 w-12 h-12 flex items-center justify-center rounded-full shrink-0 filter drop-shadow-sm">
                                {toast.icon}
                            </div>
                            <div className="flex-1 mt-0.5">
                                <p className="text-[10px] font-black text-yellow-500 uppercase tracking-widest mb-1">Succès Débloqué !</p>
                                <h4 className="text-slate-800 font-bold leading-tight text-sm">{toast.title}</h4>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </>
    );
}
