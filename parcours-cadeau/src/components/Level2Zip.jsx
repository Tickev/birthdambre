import React, { useState, useEffect, useContext, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameContext } from '../App';
import { Home, Bus, GraduationCap } from 'lucide-react';

const RERAIcon = ({ size }) => (
    <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="50" fill="#E3051C" />
        <text x="50" y="74" fontFamily="Arial, Helvetica, sans-serif" fontSize="65" fontWeight="bold" fill="white" textAnchor="middle">A</text>
    </svg>
);

const RERDIcon = ({ size }) => (
    <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="50" fill="#00814F" />
        <text x="50" y="74" fontFamily="Arial, Helvetica, sans-serif" fontSize="65" fontWeight="bold" fill="white" textAnchor="middle">D</text>
    </svg>
);

const GRID_SIZE = 6;
const TOTAL_CELLS = GRID_SIZE * GRID_SIZE;

// Points of passage in chronological order
// Verified 36-cell Hamiltonian path
const WAYPOINTS = [
    { order: 1, type: 'start', icon: Home, label: 'Maison', x: 0, y: 0, bgColor: 'bg-indigo-600' },
    { order: 2, type: 'waypoint', icon: Bus, label: 'Bus', x: 1, y: 1 },
    { order: 3, type: 'waypoint', icon: RERDIcon, label: 'RER D', x: 3, y: 2, bgColor: 'bg-transparent', iconSize: 32 },
    { order: 4, type: 'waypoint', icon: RERAIcon, label: 'RER A', x: 5, y: 1, bgColor: 'bg-transparent', iconSize: 32 },
    { order: 5, type: 'waypoint', icon: GraduationCap, label: 'École', x: 4, y: 3 },
    { order: 6, type: 'waypoint', icon: RERAIcon, label: 'RER A', x: 4, y: 5, bgColor: 'bg-transparent', iconSize: 32 },
    { order: 7, type: 'waypoint', icon: RERDIcon, label: 'RER D', x: 1, y: 3, bgColor: 'bg-transparent', iconSize: 32 },
    { order: 8, type: 'waypoint', icon: Bus, label: 'Bus', x: 2, y: 5 },
    { order: 9, type: 'end', icon: Home, label: 'Maison', x: 1, y: 4, bgColor: 'bg-indigo-600' },
];

export default function Level2Zip() {
    const { nextLevel, addJoker, markGameCompleted, completedGames } = useContext(GameContext);

    // Path history stores indices of visited cells
    const [path, setPath] = useState([]);
    const [isDragging, setIsDragging] = useState(false);
    const [isFinished, setIsFinished] = useState(completedGames?.zip || false);
    const [hasError, setHasError] = useState(false);
    const [bonusWon, setBonusWon] = useState(false);
    const [mistakesMade, setMistakesMade] = useState(0);
    const [timeElapsed, setTimeElapsed] = useState(0);
    const [hasStarted, setHasStarted] = useState(false);

    useEffect(() => {
        let timer;
        if (hasStarted && !isFinished) {
            timer = setInterval(() => {
                setTimeElapsed(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [hasStarted, isFinished]);

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const gridRef = useRef(null);

    // Helper: Convert x,y to index
    const getIndex = (x, y) => y * GRID_SIZE + x;
    // Helper: Convert index to x,y
    const getCoord = (index) => ({ x: index % GRID_SIZE, y: Math.floor(index / GRID_SIZE) });

    // Initialize the grid layout mapping indices to waypoints if they exist
    const gridWaypoints = Array(TOTAL_CELLS).fill(null);
    WAYPOINTS.forEach(wp => {
        gridWaypoints[getIndex(wp.x, wp.y)] = wp;
    });

    // Check if cell is adjacent (horizontal or vertical, not diagonal) to the last cell in path
    const isAdjacent = (idx1, idx2) => {
        if (idx1 === null || idx2 === null) return false;
        const p1 = getCoord(idx1);
        const p2 = getCoord(idx2);
        const dx = Math.abs(p1.x - p2.x);
        const dy = Math.abs(p1.y - p2.y);
        return (dx === 1 && dy === 0) || (dx === 0 && dy === 1);
    };

    const handlePointerDown = (index) => {
        if (isFinished) return;
        if (!hasStarted) setHasStarted(true);

        // Always allow restarting from the beginning 
        const waypoint = gridWaypoints[index];
        if (waypoint && waypoint.order === 1) {
            setPath([index]);
            setIsDragging(true);
            setHasError(false);
            return;
        }

        // Or backtracking to an existing point in the path
        const pathIndex = path.indexOf(index);
        if (pathIndex !== -1) {
            setPath(path.slice(0, pathIndex + 1));
            setIsDragging(true);
            setHasError(false);
        }
    };

    const handlePointerEnter = (index) => {
        if (!isDragging || isFinished) return;
        if (path.length === 0) return;

        // If hovering over a cell already in path, backtrack
        const pathIndex = path.indexOf(index);
        if (pathIndex !== -1) {
            setPath(path.slice(0, pathIndex + 1));
            return;
        }

        const lastIndex = path[path.length - 1];

        // Only allow moving to adjacent, non-visited cells
        if (isAdjacent(lastIndex, index)) {
            const newPath = [...path, index];
            setPath(newPath);
            checkWinCondition(newPath);
        }
    };

    const handlePointerUp = () => {
        setIsDragging(false);
    };

    const resetPath = () => {
        setPath([]);
        setHasError(false);
        setMistakesMade(prev => prev + 1);
    };

    const checkWinCondition = (currentPath) => {
        // Validate waypoint order
        let nextExpectedWaypointOrder = 1;
        let isValidSoFar = true;

        currentPath.forEach(idx => {
            const wp = gridWaypoints[idx];
            if (wp) {
                if (wp.order === nextExpectedWaypointOrder) {
                    nextExpectedWaypointOrder++;
                } else if (wp.order > nextExpectedWaypointOrder || wp.order < nextExpectedWaypointOrder - 1) {
                    // Reached wrong waypoint or hit one out of order
                    isValidSoFar = false;
                }
            }
        });

        if (!isValidSoFar) {
            setHasError(true);
            setTimeout(() => {
                if (!isFinished) resetPath();
            }, 600);
            return;
        }

        // Win condition: Full board covered AND last cell is the final waypoint
        if (currentPath.length === TOTAL_CELLS) {
            const lastWp = gridWaypoints[currentPath[currentPath.length - 1]];
            if (lastWp && lastWp.order === WAYPOINTS.length) {
                handleWin();
            } else {
                setHasError(true);
                setTimeout(resetPath, 600);
            }
        }
    };

    const handleWin = () => {
        setIsFinished(true);
        markGameCompleted('zip');
        if (timeElapsed < 8) {
            addJoker();
            setBonusWon(true);
        }
    };

    const resetGame = () => {
        setPath([]);
        setIsFinished(false);
        setHasStarted(false);
        setTimeElapsed(0);
        setMistakesMade(0);
        setHasError(false);
        setBonusWon(false);
    };

    return (
        <div
            className="flex flex-col md:flex-row h-full gap-6"
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
        >
            <div className="flex-1 flex flex-col relative h-full">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">Le Zip : Sa Journée</h2>
                        <p className="text-slate-500 text-sm mt-1">Trace ton trajet de la maison à l'école puis retour.</p>
                    </div>
                    <div className="bg-slate-100 text-slate-700 px-4 py-2 rounded-lg font-mono font-medium flex items-center shadow-inner">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        {formatTime(timeElapsed)}
                    </div>
                </div>

                {!isFinished ? (
                    <div className="flex-1 flex flex-col items-center justify-center -mt-2">
                        <div className="flex justify-between w-full max-w-[360px] mb-4 text-xs font-semibold text-slate-400">
                            <button
                                onClick={() => { setPath([]); setHasError(false); }}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-full transition"
                            >
                                Recommencer le tracé
                            </button>
                        </div>

                        <div
                            ref={gridRef}
                            className="grid gap-[2px] bg-slate-200 border-4 border-slate-200 rounded-2xl overflow-hidden shadow-inner select-none touch-none"
                            style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
                        >
                            {Array.from({ length: TOTAL_CELLS }).map((_, index) => {
                                const wp = gridWaypoints[index];
                                const isVisited = path.includes(index);
                                const isHead = path[path.length - 1] === index;

                                // Calculate connection classes based on neighbors in path
                                let connections = [];
                                if (isVisited) {
                                    const pathIdx = path.indexOf(index);
                                    const prev = pathIdx > 0 ? path[pathIdx - 1] : null;
                                    const next = pathIdx < path.length - 1 ? path[pathIdx + 1] : null;

                                    [prev, next].forEach(neighbor => {
                                        if (neighbor === null) return;
                                        const c1 = getCoord(index);
                                        const c2 = getCoord(neighbor);
                                        if (c2.x > c1.x) connections.push('right');
                                        if (c2.x < c1.x) connections.push('left');
                                        if (c2.y > c1.y) connections.push('bottom');
                                        if (c2.y < c1.y) connections.push('top');
                                    });
                                }

                                return (
                                    <div
                                        key={index}
                                        className="relative w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center bg-white cursor-pointer"
                                        onPointerDown={(e) => {
                                            // Prevents scrolling behavior on touch devices
                                            e.target.releasePointerCapture(e.pointerId);
                                            handlePointerDown(index);
                                        }}
                                        onPointerEnter={() => handlePointerEnter(index)}
                                    >
                                        {/* Path Tracing Elements */}
                                        {isVisited && (
                                            <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
                                                {/* Core dot/area */}
                                                <div className={`w-1/2 h-1/2 rounded-full transition-colors duration-200 ${hasError ? 'bg-red-400' : 'bg-orange-500'} ${isHead ? 'scale-125' : ''}`} />

                                                {/* Connections */}
                                                {connections.includes('right') && <div className={`absolute right-0 w-1/4 h-1/2 ${hasError ? 'bg-red-400' : 'bg-orange-500'}`} />}
                                                {connections.includes('left') && <div className={`absolute left-0 w-1/4 h-1/2 ${hasError ? 'bg-red-400' : 'bg-orange-500'}`} />}
                                                {connections.includes('top') && <div className={`absolute top-0 w-1/2 h-1/4 ${hasError ? 'bg-red-400' : 'bg-orange-500'}`} />}
                                                {connections.includes('bottom') && <div className={`absolute bottom-0 w-1/2 h-1/4 ${hasError ? 'bg-red-400' : 'bg-orange-500'}`} />}
                                            </div>
                                        )}

                                        {/* Waypoint Icons */}
                                        {wp && (
                                            <div className={`z-20 w-8 h-8 rounded-full flex items-center justify-center text-white ${wp.bgColor || 'bg-slate-800'}`}>
                                                <wp.icon size={wp.iconSize || 16} strokeWidth={2.5} />
                                                <div className="absolute -top-1 -right-1 bg-white text-slate-800 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow border border-slate-100">
                                                    {wp.order}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center justify-center py-12 flex-1 mt-4 relative z-10"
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
                            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        </div>
                        <h3 className="text-3xl font-bold text-slate-800 mb-2 z-10">Parcours Réussi !</h3>
                        <p className="text-slate-600 mb-4 text-center z-10">
                            {mistakesMade === 0 ? "Bravo, un itinéraire sans faute !" : `Tu as refait le chemin ${mistakesMade} fois. On y est arrivé !`}
                        </p>

                        <AnimatePresence>
                            {bonusWon && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-6 py-3 rounded-lg flex items-center mb-8"
                                >
                                    <span className="text-xl mr-3">✨</span>
                                    <div>
                                        <h4 className="font-bold text-sm">Joker débloqué !</h4>
                                        <p className="text-xs text-yellow-700">Ça va me coûter cher ça...</p>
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
                    <li className={`flex items-start ${isFinished && timeElapsed < 15 ? 'text-green-600 font-medium' : (isFinished ? 'text-red-500 line-through opacity-70' : 'text-slate-600')}`}>
                        <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mr-3 ${isFinished && timeElapsed < 15 ? 'border-green-500 bg-green-50 text-green-500' : (isFinished ? 'border-red-400 bg-red-50 text-red-500' : 'border-slate-300 bg-white')}`}>
                            {isFinished && timeElapsed < 15 ? '✓' : (isFinished ? '✕' : '')}
                        </div>
                        <span>2. Moins de 15 secondes</span>
                    </li>
                    {/* Challenge 3 */}
                    <li className={`flex items-start ${isFinished && timeElapsed < 8 ? 'text-green-600 font-medium' : (isFinished ? 'text-red-500 line-through opacity-70' : 'text-slate-600')}`}>
                        <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mr-3 ${isFinished && timeElapsed < 8 ? 'border-green-500 bg-green-50 text-green-500' : (isFinished ? 'border-red-400 bg-red-50 text-red-500' : 'border-slate-300 bg-white')}`}>
                            {isFinished && timeElapsed < 8 ? '✓' : (isFinished ? '✕' : '')}
                        </div>
                        <span>3. Moins de 8 secondes</span>
                    </li>
                </ul>
            </div>
        </div>
    );
}
