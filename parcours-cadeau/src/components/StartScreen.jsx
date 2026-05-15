import React, { useContext, useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { GameContext } from '../App';

import tete1 from '../accueil/tete1.png';
import tete2 from '../accueil/tete2.png';
import bgMusic from '../accueil/musique.mp3';

const FLOATING_HEADS = [
    { id: 1, src: tete1, left: '2vw', top: '5vh', delay: 0 },
    { id: 2, src: tete2, left: '85vw', top: '10vh', delay: 0.5 },
    { id: 3, src: tete1, left: '5vw', top: '80vh', delay: 1 },
    { id: 4, src: tete2, left: '80vw', top: '75vh', delay: 1.5 },
    { id: 5, src: tete1, left: '3vw', top: '40vh', delay: 0.8 },
    { id: 6, src: tete2, left: '88vw', top: '45vh', delay: 1.2 },
    { id: 7, src: tete1, left: '10vw', top: '-5vh', delay: 0.2 },
    { id: 8, src: tete2, left: '75vw', top: '92vh', delay: 0.7 },
];

export default function StartScreen() {
    const { nextLevel, unlockAchievement } = useContext(GameContext);

    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(0.5);
    const [toggleCount, setToggleCount] = useState(0);
    const audioRef = useRef(null);

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume;
        }
    }, [volume]);

    useEffect(() => {
        const handleScroll = () => {
            if (audioRef.current && !isPlaying) {
                audioRef.current.play().then(() => {
                    setIsPlaying(true);
                }).catch(e => console.log("Audio play failed on scroll:", e));
            }
        };

        // Attach to window scroll, mousewheel, and touchmove for robustness
        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('wheel', handleScroll, { passive: true });
        window.addEventListener('touchmove', handleScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('wheel', handleScroll);
            window.removeEventListener('touchmove', handleScroll);
        };
    }, [isPlaying]);

    const togglePlay = () => {
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.pause();
            } else {
                audioRef.current.play().catch(e => console.log("Audio play failed:", e));
            }
            setIsPlaying(!isPlaying);

            setToggleCount(prev => {
                const newCount = prev + 1;
                if (newCount === 5) {
                    unlockAchievement('dj');
                }
                return newCount;
            });
        }
    };

    return (
        <div className="flex flex-col h-full items-center justify-center text-center py-4 relative">
            {/* Audio Element */}
            <audio ref={audioRef} autoPlay loop src={bgMusic} />

            {/* Floating Heads Background via Portal to break out of all container restrictions  */}
            {createPortal(
                <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
                    {FLOATING_HEADS.map(head => (
                        <motion.img
                            key={head.id}
                            src={head.src}
                            alt="Tête volante"
                            className="absolute w-24 h-24 sm:w-32 sm:h-32 object-contain opacity-90 drop-shadow-2xl pointer-events-auto cursor-pointer hover:scale-110 active:scale-95 transition-transform"
                            style={{ left: head.left, top: head.top }}
                            animate={{
                                rotate: 360,
                                scale: [1, 1.2, 0.8, 1],
                            }}
                            transition={{
                                rotate: {
                                    duration: 2 + Math.random() * 2,
                                    repeat: Infinity,
                                    ease: "linear"
                                },
                                scale: {
                                    duration: 3,
                                    repeat: Infinity,
                                    ease: "easeInOut"
                                }
                            }}
                            onClick={() => {
                                // Add click handler for left heads (those with vw < 50)
                                const leftVal = parseInt(head.left);
                                if (!isNaN(leftVal) && leftVal < 50) {
                                    unlockAchievement('carotte');
                                }
                            }}
                        />
                    ))}
                </div>,
                document.body
            )}

            {/* Audio Controls (Top Right) */}
            <div className="absolute top-4 right-4 z-20 flex items-center space-x-3 bg-white/80 backdrop-blur-sm p-3 rounded-2xl shadow-sm border border-slate-200">
                <button
                    onClick={togglePlay}
                    className="w-10 h-10 flex items-center justify-center bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition"
                >
                    {isPlaying ? (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" /></svg>
                    ) : (
                        <svg className="w-5 h-5 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                    )}
                </button>
                <div className="flex flex-col items-start w-24">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Volume</label>
                    <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={volume}
                        onChange={(e) => setVolume(parseFloat(e.target.value))}
                        className="w-full accent-blue-600"
                    />
                </div>
            </div>

            {/* Main Content (Z-10 to stay above heads) */}
            <div className="z-10 flex flex-col items-center p-4 sm:p-8">
                <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", bounce: 0.5, duration: 0.8 }}
                    className="w-20 h-20 sm:w-24 sm:h-24 bg-blue-50 text-blue-500 border-4 border-white shadow-lg rounded-full flex items-center justify-center mb-6 z-10"
                >
                    <span className="text-4xl sm:text-5xl">🎉</span>
                </motion.div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-800 tracking-tight leading-tight mb-6 uppercase">
                    Le Super Anniversaire<br />
                    <span className="text-blue-600 inline-block mt-2">De La Super Ambre</span>
                </h1>

                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 sm:p-6 mb-8 text-left space-y-4 max-w-md w-full shadow-inner">
                    <p className="text-slate-700 font-semibold text-center mb-4 text-lg border-b border-slate-200 pb-2">Bienvenue dans ton aventure !</p>
                    <ul className="text-sm sm:text-base text-slate-600 space-y-4">
                        <li className="flex items-start">
                            <span className="mr-3 text-lg leading-none mt-0.5">📸</span>
                            <span><strong>Memory :</strong> Retrouve toutes tes paires en moins de 45s pour passer au niveau suivant.</span>
                        </li>
                        <li className="flex items-start">
                            <span className="mr-3 text-lg leading-none mt-0.5">🔗</span>
                            <span><strong>Le Zip :</strong> Retrace ton trajet de la journée à Ynov sans te tromper !</span>
                        </li>
                        <li className="flex items-start">
                            <span className="mr-3 text-lg leading-none mt-0.5">🧠</span>
                            <span><strong>Cémantix :</strong> On se fait un petit cemantix ? Normalement tu devrais le trouver assez vite...</span>
                        </li>
                        <li className="flex items-start">
                            <span className="mr-3 text-lg leading-none mt-0.5">🎁</span>
                            <span><strong>La Roue :</strong> C'est le moment de tourner la roue pour le cadeau !</span>
                        </li>
                    </ul>
                </div>

                <motion.button
                    whileHover={{ scale: 1.05, boxShadow: "0px 10px 25px rgba(59, 130, 246, 0.5)" }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                        // Ensure audio plays before heading to next level if it wasn't triggered
                        if (audioRef.current && !isPlaying) {
                            audioRef.current.play().catch(e => console.log(e));
                        }
                        nextLevel();
                    }}
                    className="px-8 py-4 bg-blue-600 text-white text-lg font-bold rounded-xl shadow-xl w-full sm:w-max relative z-20"
                >
                    Commencer les jeux &rarr;
                </motion.button>
            </div>
        </div>
    );
}
