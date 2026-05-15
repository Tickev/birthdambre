import React, { useState, useContext, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameContext } from '../App';
import fahSound from '../accueil/fah.mp3';

const BASE_SEGMENTS = [
    { id: 'ambre', name: 'Bracelet / Collier en Ambre 📿', color: '#d97706', weight: 10 },
    { id: 'titouan', name: 'Une nuit avec Titouan 🌙', color: '#10b981', weight: 10 },
    { id: 'mcdo', name: 'Mcdonald 🍔', color: '#f59e0b', weight: 10 },
    { id: 'trompe', name: "Trompe l'oeil 🎨", color: '#ec4899', weight: 10 },
    { id: 'kermit', name: 'Peluche Kermit 🐸', color: '#8b5cf6', weight: 10 },
    { id: 'ticket', name: 'Ticket à gratter 🎫', color: '#64748b', weight: 10 },
    { id: 'surprise', name: 'La surprise du chef 👨‍🍳', color: '#3b82f6', weight: 10 },
    { id: 'cozy', name: 'Cozy Collo 🛋️', color: '#a855f7', weight: 10 },
    { id: 'coco', name: 'Rocher coco 🥥', color: '#84cc16', weight: 10 },
    { id: 'canard', name: 'Canard TikTok 🦆', color: '#06b6d4', weight: 10 },
    { id: 'americanshop', name: 'Commande myamericanshop 🍭', color: '#f97316', weight: 10 },
];

const MYSTERY_GIFTS = [
    { id: 'stellar', name: 'Stellar restaurant', icon: '🌟', color: '#6366f1', weight: 10 },
    { id: 'asterix', name: 'Billets pour Astérix', icon: '🎢', color: '#eab308', weight: 10 },
    { id: 'massage', name: 'Massage', icon: '💆‍♀️', color: '#ef4444', weight: 10 },
];

export default function FinalWheel() {
    const { jokers } = useContext(GameContext);
    const [revealedGiftIds, setRevealedGiftIds] = useState([]);
    const [showJokerPopup, setShowJokerPopup] = useState(true);

    const [isSpinning, setIsSpinning] = useState(false);
    const [result, setResult] = useState(null);
    const [rotation, setRotation] = useState(0);

    const audioRef = useRef(null);

    useEffect(() => {
        audioRef.current = new Audio(fahSound);
    }, []);

    const mysteryGiftsList = useMemo(() => {
        // Mélanger les cadeaux mystères une seule fois au montage
        return [...MYSTERY_GIFTS].sort(() => Math.random() - 0.5);
    }, []);

    const toggleMysteryGift = (id) => {
        if (revealedGiftIds.length >= jokers) return;
        if (revealedGiftIds.includes(id)) return;

        setRevealedGiftIds(prev => [...prev, id]);
    };

    // Calculate segment angles (equal weights)
    const segments = useMemo(() => {
        const revealedGifts = MYSTERY_GIFTS
            .filter(g => revealedGiftIds.includes(g.id))
            .map(g => ({ ...g, name: `${g.name} ${g.icon}` }));

        const numJokers = revealedGifts.length;
        const totalJokerPercentage = numJokers * 5;
        const remainingPercentage = 100 - totalJokerPercentage;

        const totalBaseWeight = BASE_SEGMENTS.reduce((acc, curr) => acc + curr.weight, 0);

        let currentAngle = 0;
        
        const baseSegments = BASE_SEGMENTS.map(segment => {
            const percentage = (segment.weight / totalBaseWeight) * remainingPercentage;
            const angleSpan = (percentage / 100) * 360;
            const start = currentAngle;
            const end = currentAngle + angleSpan;
            currentAngle += angleSpan;
            return {
                ...segment,
                percentage,
                angleSpan,
                start,
                end
            };
        });

        const jokerSegments = revealedGifts.map(segment => {
            const percentage = 5;
            const angleSpan = (percentage / 100) * 360;
            const start = currentAngle;
            const end = currentAngle + angleSpan;
            currentAngle += angleSpan;
            return {
                ...segment,
                percentage,
                angleSpan,
                start,
                end
            };
        });

        return [...baseSegments, ...jokerSegments];
    }, [revealedGiftIds]);

    const generateConicGradient = () => {
        let currentPct = 0;
        const gradientStops = segments.map(seg => {
            const startPct = currentPct;
            const endPct = currentPct + seg.percentage;
            currentPct = endPct;
            return `${seg.color} ${startPct}% ${endPct}%`;
        });
        return `conic-gradient(${gradientStops.join(', ')})`;
    };

    const spin = () => {
        if (isSpinning || (result && result.id !== 'titouan')) return;

        setIsSpinning(true);
        setResult(null);

        if (audioRef.current) {
            audioRef.current.muted = true;
            audioRef.current.play().then(() => {
                audioRef.current.pause();
                audioRef.current.currentTime = 0;
                audioRef.current.muted = false;
            }).catch(e => {
                console.error("Audio unlock failed:", e);
                audioRef.current.muted = false;
            });
        }

        // Random extra rotation (at least 5 full spins)
        const extraSpins = 5 * 360;
        const randomAngle = Math.floor(Math.random() * 360);
        const totalRotation = rotation + extraSpins + randomAngle;

        setRotation(totalRotation);

        // Calculate which segment wins
        setTimeout(() => {
            const finalAngle = (360 - (totalRotation % 360)) % 360;
            const winningSeg = segments.find(s => finalAngle >= s.start && finalAngle < s.end);

            setResult(winningSeg);
            setIsSpinning(false);
            
            if (audioRef.current) {
                audioRef.current.currentTime = 0;
                audioRef.current.play().catch(e => console.error("Audio play failed:", e));
            }
        }, 4000); // Wait for animation to finish
    };

    return (
        <div className="flex flex-col h-full items-center">

            <div className="relative w-64 h-64 sm:w-80 sm:h-80 my-8">
                {/* Pointer (Top Center) */}
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 z-10 flex items-center justify-center filter drop-shadow-md">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="text-slate-800 w-10 h-10 rotate-180">
                        <path d="M12 2L22 20H2L12 2Z" />
                    </svg>
                </div>

                {/* The Wheel */}
                <motion.div
                    animate={{ rotate: rotation }}
                    transition={{ duration: 4, ease: [0.15, 0.85, 0.2, 1] }}
                    className="w-full h-full rounded-full border-4 border-white shadow-xl overflow-hidden relative"
                    style={{ background: generateConicGradient() }}
                >
                    {/* Center pin */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-inner z-20 border-2 border-slate-100" />
                </motion.div>
            </div>

            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={spin}
                disabled={isSpinning || (result && result.id !== 'titouan')}
                className="px-8 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition shadow-lg w-full md:w-auto z-10"
            >
                {isSpinning ? 'Ça tourne !' : (result && result.id === 'titouan') ? 'Relancer la roue !' : result ? 'Résultat dévoilé' : 'Tourner la roue'}
            </motion.button>

            {/* Legend & Result Area */}
            <div className="mt-8 w-full max-w-2xl text-left">
                {result ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`bg-green-50 border-2 border-green-200 p-6 rounded-2xl text-center`}
                    >
                        <h3 className="text-xl font-medium text-emerald-800 mb-2">Tu as gagné...</h3>
                        <p className={`text-3xl sm:text-4xl font-black text-emerald-600 drop-shadow-sm`}>
                            {result.name}
                        </p>
                        {result.id === 'titouan' && (
                            <p className="mt-4 text-emerald-700 font-medium">Et tu peux aussi relancer la roue !</p>
                        )}
                    </motion.div>
                ) : (
                    <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 shadow-sm">
                        <div className="flex flex-col sm:flex-row justify-between items-center mb-4">
                            <h4 className="font-bold text-slate-800 mb-4 sm:mb-0">Cadeaux de la roue</h4>
                            {revealedGiftIds.length > 0 && (
                                <div className="bg-purple-100 text-purple-700 font-bold px-4 py-2 rounded-full text-sm border border-purple-200 shadow-sm whitespace-nowrap">
                                    {revealedGiftIds.length} Cadeau{revealedGiftIds.length > 1 ? 'x' : ''} Mystère{revealedGiftIds.length > 1 ? 's' : ''} ajouté{revealedGiftIds.length > 1 ? 's' : ''} !
                                </div>
                            )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                            {segments.map(seg => {
                                const isMystery = MYSTERY_GIFTS.some(g => g.id === seg.id);
                                return (
                                    <div
                                        key={seg.id}
                                        className={`flex items-center p-3 rounded-lg border-2 ${isMystery ? 'bg-purple-50 border-purple-200 shadow-sm' : 'bg-white border-transparent shadow'}`}
                                    >
                                        <span className="w-4 h-4 rounded-full mr-3 shrink-0 shadow-inner" style={{ backgroundColor: seg.color }}></span>
                                        <span className={`truncate flex-1 ${isMystery ? 'font-bold text-purple-900' : 'text-slate-700 font-medium'}`}>{seg.name}</span>
                                        {isMystery && <span className="text-xs font-bold text-purple-600 ml-2 bg-purple-200 px-2 py-1 rounded-md">Bonus</span>}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* JOKER EXPLANATION POPUP */}
            <AnimatePresence>
                {showJokerPopup && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: -20 }}
                            className="bg-white rounded-3xl shadow-2xl p-6 md:p-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col items-center relative"
                        >
                            {jokers > 0 ? (
                                <>
                                    <div className="text-center mb-8">
                                        <div className="text-6xl mb-4">🎁</div>
                                        <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight">Cadeaux Mystères !</h2>
                                        <p className="text-slate-600 mt-4 text-lg leading-relaxed max-w-2xl mx-auto">
                                            Félicitations, tu as remporté <strong className="text-purple-600 font-extrabold text-2xl">{jokers} joker{jokers > 1 ? 's' : ''}</strong> ! <br />
                                            Tu peux révéler <strong>{jokers} cadeau{jokers > 1 ? 'x' : ''} mystère{jokers > 1 ? 's' : ''}</strong> pour les ajouter à ta roue. Clique sur les cartes ci-dessous.
                                        </p>
                                        <div className="mt-6 inline-block bg-purple-100 text-purple-800 font-bold px-6 py-2 rounded-full text-md shadow-sm border border-purple-200">
                                            Cadeaux à révéler : {jokers - revealedGiftIds.length} / {jokers}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap justify-center gap-4 sm:gap-8 w-full mb-10">
                                        {mysteryGiftsList.map((gift, index) => {
                                            const isRevealed = revealedGiftIds.includes(gift.id);
                                            return (
                                                <div
                                                    key={gift.id}
                                                    className="relative w-28 h-40 sm:w-36 sm:h-52"
                                                >
                                                    <AnimatePresence mode="wait">
                                                        {!isRevealed ? (
                                                            <motion.button
                                                                key="front"
                                                                onClick={() => toggleMysteryGift(gift.id)}
                                                                disabled={revealedGiftIds.length >= jokers}
                                                                whileHover={{ scale: 1.05 }}
                                                                whileTap={{ scale: 0.95 }}
                                                                exit={{ rotateY: 90, opacity: 0, transition: { duration: 0.2 } }}
                                                                className={`absolute inset-0 w-full h-full bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl shadow-xl border-4 border-purple-300 flex items-center justify-center flex-col focus:outline-none focus:ring-4 focus:ring-purple-300 ${revealedGiftIds.length >= jokers ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                                                            >
                                                                <span className="text-4xl sm:text-5xl filter drop-shadow-md">❓</span>
                                                                <span className="text-white font-bold mt-4 text-xs sm:text-sm text-center px-2">Carte {index + 1}</span>
                                                            </motion.button>
                                                        ) : (
                                                            <motion.div
                                                                key="back"
                                                                initial={{ rotateY: -90, opacity: 0 }}
                                                                animate={{ rotateY: 0, opacity: 1, transition: { duration: 0.3 } }}
                                                                className="absolute inset-0 w-full h-full bg-white rounded-2xl shadow-xl border-4 flex flex-col items-center justify-center p-3 text-center overflow-hidden"
                                                                style={{ borderColor: gift.color }}
                                                            >
                                                                <span className="text-4xl sm:text-5xl mb-2 sm:mb-3 drop-shadow">{gift.icon}</span>
                                                                <span className="font-extrabold text-slate-800 text-xs sm:text-sm leading-tight">
                                                                    {gift.name}
                                                                </span>
                                                                <span className="text-[10px] text-slate-500 mt-1 font-semibold">
                                                                    5% de chance
                                                                </span>
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="flex justify-center w-full">
                                        <button
                                            onClick={() => setShowJokerPopup(false)}
                                            disabled={revealedGiftIds.length < jokers}
                                            className="px-8 py-4 bg-purple-600 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-purple-700 hover:scale-105 transition-all w-full sm:w-auto disabled:bg-slate-300 disabled:hover:scale-100 disabled:cursor-not-allowed disabled:text-slate-500"
                                        >
                                            {revealedGiftIds.length < jokers ? `Choisis tes ${jokers} cadeaux` : "Valider et voir la Roue"}
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="text-center py-8 sm:py-10 px-4">
                                    <div className="text-6xl sm:text-7xl mb-6">😬</div>
                                    <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800 mb-6">Aïe, aucun Joker...</h2>
                                    <p className="text-slate-600 text-lg sm:text-xl leading-relaxed mb-10 max-w-lg mx-auto">
                                        Tu n'as malheureusement gagné aucun joker pendant les défis. Tu ne pourras donc pas débloquer les cadeaux mystères. Croise les doigts pour la roue !
                                    </p>
                                    <button
                                        onClick={() => setShowJokerPopup(false)}
                                        className="px-8 sm:px-10 py-4 bg-blue-600 text-white font-bold text-lg sm:text-xl rounded-xl shadow-lg hover:bg-blue-700 hover:scale-105 transition-all w-full sm:w-auto"
                                    >
                                        Aller à la Roue
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
}
