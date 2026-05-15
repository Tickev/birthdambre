import React, { useState, createContext } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Level1Memory from './components/Level1Memory';
import Level2Zip from './components/Level2Zip';
import Level3Cemantix from './components/Level3Cemantix';
import FinalWheel from './components/FinalWheel';
import StartScreen from './components/StartScreen';
import Achievements from './components/Achievements';

export const GameContext = createContext();

export default function App() {
    const [currentLevel, setCurrentLevel] = useState(0);
    const [jokers, setJokers] = useState(0);
    const [completedGames, setCompletedGames] = useState({
        memory: false,
        zip: false,
        cemantix: false
    });

    const nextLevel = () => {
        setCurrentLevel(prev => Math.min(prev + 1, 4));
    };

    const previousLevel = () => {
        setCurrentLevel(prev => Math.max(prev - 1, 0)); // Allow going back to start screen
    };

    const markGameCompleted = (gameId) => {
        setCompletedGames(prev => ({ ...prev, [gameId]: true }));
    };

    const addJoker = () => {
        setJokers(prev => Math.min(prev + 1, 3));
    };

    const [achievements, setAchievements] = useState({
        carotte: false,
        memoryClicks: false,
        cemantixHomme: false,
        poussin: false,
        dj: false,
    });

    const unlockAchievement = (id) => {
        setAchievements(prev => {
            if (!prev[id]) {
                return { ...prev, [id]: true };
            }
            return prev;
        });
    };

    const getPageTitle = () => {
        switch (currentLevel) {
            case 0: return "";
            case 1: return "Memory Photo";
            case 2: return "Le Zip : Sa Journée";
            case 3: return "Cémantix Custom";
            case 4: return "La Roue";
            default: return "";
        }
    };

    return (
        <GameContext.Provider value={{ currentLevel, nextLevel, previousLevel, jokers, addJoker, completedGames, markGameCompleted, achievements, unlockAchievement }}>
            <div className="min-h-screen flex flex-col items-center p-4 bg-slate-50 font-sans text-slate-900">
                <header className="w-full max-w-4xl py-6 flex justify-between items-center px-4 mb-4">
                    <h1 className="text-xl font-semibold tracking-tight text-slate-800">{getPageTitle()}</h1>
                    <div className="flex space-x-2">
                        {[1, 2, 3, 4].map(level => (
                            <div
                                key={level}
                                className={`w-3 h-3 rounded-full transition-colors duration-500 ${level === currentLevel ? 'bg-blue-500' :
                                    level < currentLevel ? 'bg-blue-300' : 'bg-slate-200'
                                    }`}
                            />
                        ))}
                    </div>
                </header>

                <main className="flex-1 w-full max-w-4xl bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8 relative overflow-hidden flex flex-col">
                    <AnimatePresence mode="wait">
                        {currentLevel === 0 && (
                            <motion.div key="level0" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="h-full">
                                <StartScreen />
                            </motion.div>
                        )}

                        {currentLevel === 1 && (
                            <motion.div key="level1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="h-full">
                                <Level1Memory />
                            </motion.div>
                        )}

                        {currentLevel === 2 && (
                            <motion.div key="level2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="h-full">
                                <Level2Zip />
                            </motion.div>
                        )}

                        {currentLevel === 3 && (
                            <motion.div key="level3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="h-full">
                                <Level3Cemantix />
                            </motion.div>
                        )}

                        {currentLevel === 4 && (
                            <motion.div key="level4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="h-full">
                                <FinalWheel />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </main>

                <footer className="mt-8 mb-8 flex flex-col items-center gap-4 w-full max-w-4xl px-4">
                    {/* Global Navigation */}
                    {currentLevel >= 1 && currentLevel <= 4 && (() => {
                        const isNextDisabled = (currentLevel === 1 && !completedGames.memory) || 
                                               (currentLevel === 2 && !completedGames.zip) || 
                                               (currentLevel === 3 && !completedGames.cemantix);

                        return (
                            <div className="flex justify-between w-full z-20">
                                <button 
                                    onClick={previousLevel}
                                    className="px-6 py-2 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition-colors"
                                >
                                    ← {currentLevel === 1 ? "Accueil" : "Jeu Précédent"}
                                </button>
                                
                                {currentLevel <= 3 ? (
                                    <button 
                                        onClick={nextLevel}
                                        disabled={isNextDisabled}
                                        className={`px-6 py-2 font-bold rounded-xl transition-all shadow-md ${
                                            isNextDisabled
                                                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                                : currentLevel === 3
                                                    ? 'bg-gradient-to-r from-yellow-400 to-amber-500 text-yellow-900 hover:scale-105'
                                                    : 'bg-blue-100 text-blue-700 hover:bg-blue-200 hover:scale-105'
                                        }`}
                                        title={isNextDisabled ? "Tu dois réussir ce jeu avant de passer au suivant" : ""}
                                    >
                                        {currentLevel === 3 ? "Aller à la Roue !" : "Jeu Suivant →"}
                                    </button>
                                ) : (
                                    <div />
                                )}
                            </div>
                        );
                    })()}

                    <div className="text-sm text-slate-400">
                        <span 
                            className="cursor-pointer hover:scale-125 transition-transform inline-block" 
                            onClick={() => unlockAchievement('poussin')}
                        >
                            🐥
                        </span>
                    </div>
                </footer>

                {/* Global Achievements Modal */}
                <Achievements />
            </div>
        </GameContext.Provider>
    );
}
