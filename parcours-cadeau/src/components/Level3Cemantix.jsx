import React, { useState, useContext, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameContext } from '../App';

// Configuration of the secret word and a simulated dictionary of closeness.
// Real Cemantix uses Word2Vec space geometry. Here we simulate it with a hardcoded map.
const SECRET_WORD = "tiramisu";

// Simulated word distance (0 to 100). Higher is closer.
// We map common words a user might try to a heat value.
const DICTIONARY = {
    "tiramisu": 100,
    // Very hot
    "mascarpone": 99,
    "boudoir": 98,
    "boudoirs": 98,
    "café": 97,
    "cacao": 96,
    "dessert": 95,
    "desserts": 95,
    "amaretto": 94,
    "italien": 93,
    "italienne": 93,
    "savoiardi": 92,
    "pâtisserie": 91,
    "pâtisseries": 91,
    "italie": 90,
    // Hot
    "biscuit": 89,
    "biscuits": 89,
    "gâteau": 88,
    "gâteaux": 88,
    "crème": 87,
    "crèmes": 87,
    "verrine": 86,
    "verrines": 86,
    "oeuf": 85,
    "oeufs": 85,
    "œuf": 85,
    "œufs": 85,
    "sucre": 84,
    "chocolat": 83,
    "gourmandise": 82,
    "gourmandises": 82,
    "marsala": 81,
    "jaune": 80,
    "jaunes": 80,
    "blanc": 79,
    "blancs": 79,
    "monter": 78,
    "neige": 77,
    "froid": 76,
    "réfrigérateur": 75,
    "frigo": 74,
    "reposer": 73,
    // Warm
    "cuillère": 72,
    "cuillères": 72,
    "douceur": 71,
    "spécialité": 70,
    "liqueur": 69,
    "rhum": 68,
    "alcool": 67,
    "tremper": 66,
    "poudre": 65,
    "saupoudrer": 64,
    "recette": 63,
    "recettes": 63,
    "cuisine": 62,
    "cuisiner": 62,
    "chef": 61,
    "restaurant": 60,
    "menu": 59,
    "dégustation": 58,
    "déguster": 57,
    "manger": 56,
    "repas": 55,
    "dîner": 54,
    "déjeuner": 53,
    "gourmand": 52,
    "gourmande": 52,
    "faim": 51,
    "appétit": 50,
    // Tepid
    "vanille": 49,
    "fraise": 48,
    "fraises": 48,
    "framboise": 47,
    "framboises": 47,
    "fruit": 46,
    "fruits": 46,
    "rouge": 45,
    "rouges": 45,
    "citron": 44,
    "caramel": 43,
    "nappage": 42,
    "glace": 41,
    "tarte": 40,
    "mousse": 39,
    "panna": 38,
    "cotta": 37,
    "dolce": 36,
    "vita": 35,
    "rome": 34,
    "venise": 33,
    "florence": 32,
    "naples": 31,
    "pizza": 30,
    "pâtes": 29,
    "pasta": 28,
    "plat": 27,
    "nourriture": 26,
    "aliment": 25,
    "partager": 24,
    "famille": 23,
    "amis": 22,
    "plaisir": 21,
    "joie": 20,
    "anniversaire": 19,
    "cadeau": 18,
    "surprise": 17
};

// Simple pseudo-random hash to give consistent "cold" scores to unknown words
const getColdScore = (word) => {
    let hash = 0;
    for (let i = 0; i < word.length; i++) {
        hash = word.charCodeAt(i) + ((hash << 5) - hash);
    }
    // Map hash to a value between 1 and 25
    return Math.abs(hash % 25) + 1;
};

const getWordScore = (word) => {
    const normalized = word.toLowerCase().trim();
    if (DICTIONARY[normalized] !== undefined) {
        return DICTIONARY[normalized];
    }
    return getColdScore(normalized);
};

const getHeatColor = (score) => {
    if (score === 100) return "bg-green-500 text-white";
    if (score >= 80) return "bg-red-500 text-white";
    if (score >= 60) return "bg-orange-400 text-white";
    if (score >= 40) return "bg-amber-300 text-slate-800";
    if (score >= 20) return "bg-blue-300 text-slate-800";
    return "bg-blue-100 text-slate-800";
};

const getHeatEmoji = (score) => {
    if (score === 100) return "🎯";
    if (score >= 80) return "🔥";
    if (score >= 60) return "🥵";
    if (score >= 40) return "😎";
    if (score >= 20) return "🥶";
    return "🧊";
};

export default function Level3Cemantix() {
    const { nextLevel, addJoker, markGameCompleted, completedGames, unlockAchievement } = useContext(GameContext);

    const [inputValue, setInputValue] = useState("");
    const [attempts, setAttempts] = useState([]);
    const [isFinished, setIsFinished] = useState(completedGames?.cemantix || false);
    const [bonusWon, setBonusWon] = useState(false);
    const [gameWon, setGameWon] = useState(completedGames?.cemantix || false);
    const listRef = useRef(null);

    const handleSubmit = (e) => {
        e.preventDefault();
        const word = inputValue.trim().toLowerCase();

        if (word === "homme") {
            unlockAchievement('cemantixHomme');
        }

        if (!word || attempts.find(a => a.word === word)) {
            setInputValue("");
            return; // Already tried or empty
        }

        const score = getWordScore(word);

        const newAttempt = {
            word,
            score,
            id: Date.now()
        };

        // Sort attempts by score descending
        const newAttempts = [...attempts, newAttempt].sort((a, b) => b.score - a.score);
        setAttempts(newAttempts);
        setInputValue("");

        if (score === 100) {
            const finalAttemptsCount = newAttempts.length;
            setTimeout(() => {
                setGameWon(true);
                setIsFinished(true);
                markGameCompleted('cemantix');

                if (newAttempts.length <= 30) {
                    addJoker();
                    setBonusWon(true);
                }
            }, 500);
        }
    };

    const resetGame = () => {
        setInputValue("");
        setAttempts([]);
        setIsFinished(false);
        setBonusWon(false);
        setGameWon(false);
    };

    return (
        <div className="flex flex-col md:flex-row h-full gap-6">
            <div className="flex-1 flex flex-col relative h-full">
                <div className="mb-4 text-center">
                    <h2 className="text-2xl font-bold text-slate-800">Cémantix Custom</h2>
                    <p className="text-slate-500 text-sm mt-1">Trouve le mot mystère (indice: tu adores !)</p>
                </div>

                {!isFinished ? (
                    <div className="flex flex-col flex-1">
                        <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
                            <input
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                placeholder="Tape un mot..."
                                className="flex-1 px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-sm text-slate-800"
                            />
                            <button
                                type="submit"
                                disabled={!inputValue.trim()}
                                className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 transition"
                            >
                                Tester
                            </button>
                        </form>

                        <div
                            className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar"
                            ref={listRef}
                        >
                            <AnimatePresence>
                                {attempts.length === 0 && (
                                    <motion.div key="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center text-slate-400 py-10 italic">
                                        Aucun mot testé pour le moment...
                                    </motion.div>
                                )}
                                {attempts.map((item, index) => (
                                    <motion.div
                                        key={item.id}
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className={`flex justify-between items-center px-4 py-3 rounded-lg font-medium shadow-sm border border-slate-100 ${getHeatColor(item.score)}`}
                                    >
                                        <span className="capitalize">{item.word}</span>
                                        <div className="flex items-center space-x-3">
                                            <span className="text-sm tracking-wider opacity-90">{item.score.toFixed(2)}%</span>
                                            <span className="text-xl">{getHeatEmoji(item.score)}</span>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center justify-center py-12 flex-1 relative z-10"
                    >
                        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none flex items-center justify-center">
                            {/* Simple confetti effect simulation with CSS/framer */}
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
                            <span className="text-4xl">🎯</span>
                        </div>
                        <h3 className="text-3xl font-bold text-slate-800 mb-2 z-10">Mot Mystère Trouvé !</h3>
                        <p className="text-slate-600 mb-8 z-10 text-center">
                            Le mot était bien <strong className="text-slate-800 uppercase text-lg">"{SECRET_WORD}"</strong>. Tu as réussi en {attempts.length} essai(s).
                        </p>

                        <AnimatePresence>
                            {bonusWon && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-6 py-3 rounded-lg flex items-center mb-8 z-10"
                                >
                                    <span className="text-xl mr-3">✨</span>
                                    <div>
                                        <h4 className="font-bold text-sm">Joker débloqué !</h4>
                                        <p className="text-xs text-yellow-700">L'anniversaire qui me rend pauvre...</p>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="flex justify-center mt-6 z-10 w-full">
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
            <div className="w-full md:w-64 shrink-0 bg-slate-50 rounded-xl p-5 border border-slate-200 h-fit flex flex-col self-start z-10">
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
                    <li className={`flex items-start ${isFinished && attempts.length < 40 ? 'text-green-600 font-medium' : (isFinished ? 'text-red-500 line-through opacity-70' : 'text-slate-600')}`}>
                        <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mr-3 ${isFinished && attempts.length < 40 ? 'border-green-500 bg-green-50 text-green-500' : (isFinished ? 'border-red-400 bg-red-50 text-red-500' : 'border-slate-300 bg-white')}`}>
                            {isFinished && attempts.length < 40 ? '✓' : (isFinished ? '✕' : '')}
                        </div>
                        <span>2. Moins de 40 mots</span>
                    </li>
                    {/* Challenge 3 */}
                    <li className={`flex items-start ${isFinished && attempts.length < 30 ? 'text-green-600 font-medium' : (isFinished ? 'text-red-500 line-through opacity-70' : 'text-slate-600')}`}>
                        <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mr-3 ${isFinished && attempts.length < 30 ? 'border-green-500 bg-green-50 text-green-500' : (isFinished ? 'border-red-400 bg-red-50 text-red-500' : 'border-slate-300 bg-white')}`}>
                            {isFinished && attempts.length < 30 ? '✓' : (isFinished ? '✕' : '')}
                        </div>
                        <span>3. Moins de 30 mots</span>
                    </li>
                </ul>
            </div>
        </div>
    );
}
