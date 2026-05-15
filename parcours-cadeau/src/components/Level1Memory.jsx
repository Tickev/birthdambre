import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameContext } from '../App';

import img1 from '../memory/ambre1.jpg';
import img2 from '../memory/ambre2.jpg';
import img3 from '../memory/ambre3.jpg';
import img4 from '../memory/ambre4.jpg';
import img5 from '../memory/ambre5.jpg';
import img6 from '../memory/ambre6.jpg';
import img7 from '../memory/ambre7.jpg';
import img8 from '../memory/ambre8.jpg';

const IMAGES = [
    img1,
    img2,
    img3,
    img4,
    img5,
    img6,
    img7,
    img8,
];

const playFlipSound = () => {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
    } catch (e) {
        console.log("AudioContext not supported");
    }
};

const playMatchSound = () => {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.2);
        gainNode.gain.setValueAtTime(0, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
    } catch (e) {
        console.log("AudioContext not supported");
    }
};

export default function Level1Memory() {
    const { nextLevel, addJoker, unlockAchievement, completedGames, markGameCompleted } = useContext(GameContext);

    const [cards, setCards] = useState([]);
    const [flippedIndices, setFlippedIndices] = useState([]);
    const [matchedPairs, setMatchedPairs] = useState([]);
    const [totalClicks, setTotalClicks] = useState(0);
    const [timeElapsed, setTimeElapsed] = useState(0);
    const [isPlaying, setIsPlaying] = useState(!completedGames?.memory);
    const [isFinished, setIsFinished] = useState(completedGames?.memory || false);
    const [bonusWon, setBonusWon] = useState(false);

    const initializeCards = () => {
        return [...IMAGES, ...IMAGES]
            .sort(() => Math.random() - 0.5)
            .map((url, index) => ({ id: index, url }));
    };

    useEffect(() => {
        if (!completedGames?.memory) {
            setCards(initializeCards());
            setIsPlaying(true);
        } else {
            // Already won: initialize a filled board just visually
            const c = initializeCards();
            setCards(c);
            setMatchedPairs(c.map(card => card.url));
        }
    }, [completedGames?.memory]);

    useEffect(() => {
        let timer;
        if (isPlaying && !isFinished) {
            timer = setInterval(() => {
                setTimeElapsed(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [isPlaying, isFinished]);

    const handleCardClick = (index) => {
        playFlipSound();
        // Prevent clicking if card is already flipped, matched, or 2 cards are currently flipping, or game finished
        if (
            isFinished ||
            flippedIndices.includes(index) ||
            matchedPairs.includes(cards[index].url) ||
            flippedIndices.length === 2
        ) return;

        const newTotalClicks = totalClicks + 1;
        setTotalClicks(newTotalClicks);
        if (newTotalClicks === 30) {
            unlockAchievement('memoryClicks');
        }

        const newFlipped = [...flippedIndices, index];
        setFlippedIndices(newFlipped);

        if (newFlipped.length === 2) {
            const idx1 = newFlipped[0];
            const idx2 = newFlipped[1];

            if (cards[idx1].url === cards[idx2].url) {
                // Match!
                playMatchSound();
                const newMatched = [...matchedPairs, cards[idx1].url];
                setMatchedPairs(newMatched);
                setFlippedIndices([]);

                // Check win condition
                if (newMatched.length === IMAGES.length) {
                    handleWin();
                }
            } else {
                // No match, flip back after a delay
                setTimeout(() => {
                    setFlippedIndices([]);
                }, 1000);
            }
        }
    };

    const handleWin = () => {
        setIsPlaying(false);
        setIsFinished(true);
        markGameCompleted('memory');

        // Check joker conditions (all 3)
        if (timeElapsed < 30) {
            addJoker();
            setBonusWon(true);
        }
    };

    const resetGame = () => {
        setCards(initializeCards());
        setMatchedPairs([]);
        setFlippedIndices([]);
        setIsPlaying(true);
        setIsFinished(false);
        setTimeElapsed(0);
        setBonusWon(false);
    };

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    return (
        <div className="flex flex-col md:flex-row h-full gap-6">
            <div className="flex-1 flex flex-col relative h-full">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">Memory Photo</h2>
                        <p className="text-slate-500 text-sm mt-1">Trouve toutes tes paires.</p>
                    </div>
                    <div className="bg-slate-100 text-slate-700 px-4 py-2 rounded-lg font-mono font-medium flex items-center shadow-inner">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        {formatTime(timeElapsed)}
                    </div>
                </div>

                {!isFinished ? (
                    <div className="grid grid-cols-4 gap-2 sm:gap-4 flex-1 content-start md:pb-0 pb-6">
                        {cards.map((card, index) => {
                            const isFlipped = flippedIndices.includes(index) || matchedPairs.includes(card.url);
                            return (
                                <div
                                    key={card.id}
                                    onClick={() => handleCardClick(index)}
                                    className={`relative aspect-square cursor-pointer perspective-1000 ${matchedPairs.includes(card.url) ? 'opacity-80' : ''}`}
                                >
                                    <motion.div
                                        className="w-full h-full relative preserve-3d"
                                        initial={false}
                                        animate={{
                                            rotateY: isFlipped ? 180 : 0,
                                            scale: isFlipped ? 1 : 0.95
                                        }}
                                        transition={{ duration: 0.3, ease: "easeInOut" }}
                                        whileHover={{ scale: isFlipped ? 1 : 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                    >
                                        {/* Front (Hidden state) */}
                                        <div className="absolute inset-0 backface-hidden bg-slate-200 rounded-xl border-2 border-slate-300 shadow-sm flex items-center justify-center hover:bg-blue-50 transition-colors" style={{ backfaceVisibility: 'hidden' }}>
                                            <span className="text-slate-400 text-2xl font-bold opacity-30">?</span>
                                        </div>

                                        {/* Back (Revealed state) */}
                                        <div
                                            className="absolute inset-0 backface-hidden bg-white rounded-xl overflow-hidden shadow-md border border-slate-200"
                                            style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden' }}
                                        >
                                            <img src={card.url} alt="memory card" className="w-full h-full object-cover" />
                                        </div>
                                    </motion.div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center justify-center py-12 relative z-10"
                    >
                        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none flex items-center justify-center">
                            {[...Array(12)].map((_, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ y: 0, x: 0, opacity: 1 }}
                                    animate={{
                                        y: [0, -200, 300],
                                        x: [0, (Math.random() - 0.5) * 300, (Math.random() - 0.5) * 400],
                                        opacity: [1, 1, 0],
                                        rotate: [0, Math.random() * 360]
                                    }}
                                    transition={{ duration: 2.5, ease: "easeOut", delay: Math.random() * 0.5 }}
                                    className="absolute w-3 h-3 rounded-full"
                                    style={{ backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'][Math.floor(Math.random() * 4)] }}
                                />
                            ))}
                        </div>

                        <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-6 z-10">
                            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                        <h3 className="text-3xl font-bold text-slate-800 mb-2 z-10">Niveau Réussi !</h3>
                        <p className="text-slate-600 mb-4 text-center z-10">Tu as trouvé toutes les paires en {formatTime(timeElapsed)} minutes.</p>

                        <AnimatePresence>
                            {bonusWon && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-6 py-3 rounded-lg flex items-center mb-8"
                                >
                                    <span className="text-xl mr-3">🎉</span>
                                    <div>
                                        <h4 className="font-bold text-sm">Joker débloqué !</h4>
                                        <p className="text-xs text-yellow-700">Rah ouais elle VEUT LES CADEAUX</p>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="flex justify-center mt-4 z-10 w-full">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={resetGame}
                                className="px-8 py-3 bg-slate-200 text-slate-800 font-medium rounded-xl shadow-sm w-full sm:w-auto hover:bg-slate-300 transition-colors"
                            >
                                <span className="mr-2">🔄</span> Rejouer
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Sidebar with challenges */}
            <div className="w-full md:w-64 shrink-0 bg-slate-50 rounded-xl p-5 border border-slate-200 h-fit flex flex-col self-start">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center">
                    <span className="text-xl mr-2">🌟</span> Défis du jeu
                </h3>
                <ul className="space-y-3 text-sm">
                    {/* Challenge 1 */}
                    <li className={`flex items-start ${isFinished ? 'text-green-600 font-medium' : 'text-slate-600'}`}>
                        <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mr-3 ${isFinished ? 'border-green-500 bg-green-50 text-green-500' : 'border-slate-300 bg-white'}`}>
                            {isFinished ? '✓' : ''}
                        </div>
                        <span>1. Réussir le jeu</span>
                    </li>
                    {/* Challenge 2 */}
                    <li className={`flex items-start ${isFinished && timeElapsed < 45 ? 'text-green-600 font-medium' : (isFinished ? 'text-red-500 line-through opacity-70' : 'text-slate-600')}`}>
                        <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mr-3 ${isFinished && timeElapsed < 45 ? 'border-green-500 bg-green-50 text-green-500' : (isFinished ? 'border-red-400 bg-red-50 text-red-500' : 'border-slate-300 bg-white')}`}>
                            {isFinished && timeElapsed < 45 ? '✓' : (isFinished ? '✕' : '')}
                        </div>
                        <span>2. Moins de 45 secondes</span>
                    </li>
                    {/* Challenge 3 */}
                    <li className={`flex items-start ${isFinished && timeElapsed < 30 ? 'text-green-600 font-medium' : (isFinished ? 'text-red-500 line-through opacity-70' : 'text-slate-600')}`}>
                        <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mr-3 ${isFinished && timeElapsed < 30 ? 'border-green-500 bg-green-50 text-green-500' : (isFinished ? 'border-red-400 bg-red-50 text-red-500' : 'border-slate-300 bg-white')}`}>
                            {isFinished && timeElapsed < 30 ? '✓' : (isFinished ? '✕' : '')}
                        </div>
                        <span>3. Moins de 30 secondes</span>
                    </li>
                </ul>
            </div>
        </div>
    );
}
