import React, { useState, useEffect } from 'react';
import { Play, Pause, ChevronRight, Check, X, Timer } from 'lucide-react';

// CSS for hiding scrollbar
const style = document.createElement('style');
style.textContent = `
  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
`;
document.head.appendChild(style);

const WorkoutApp = () => {
    const [selectedWorkout, setSelectedWorkout] = useState(null);
    const [isWorkoutActive, setIsWorkoutActive] = useState(false);
    const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
    const [elapsedTime, setElapsedTime] = useState(0);
    const [isTimerRunning, setIsTimerRunning] = useState(false);
    const [exerciseResults, setExerciseResults] = useState([]);
    const [currentWeight, setCurrentWeight] = useState('');
    const [isCompleted, setIsCompleted] = useState(null);
    const [showSummary, setShowSummary] = useState(false);
    const [restTime, setRestTime] = useState(0);
    const [isRestTimerRunning, setIsRestTimerRunning] = useState(false);
    const [darkMode, setDarkMode] = useState(() => {
        const saved = localStorage.getItem('darkMode');
        return saved ? JSON.parse(saved) : false;
    });
    const [activeTime, setActiveTime] = useState(0);
    const [workoutHistory, setWorkoutHistory] = useState(() => {
        const saved = localStorage.getItem('workoutHistory');
        return saved ? JSON.parse(saved) : [];
    });
    const [touchStart, setTouchStart] = useState(null);
    const [touchEnd, setTouchEnd] = useState(null);
    const [showStats, setShowStats] = useState(false);

    const workouts = [
        {
            id: 1,
            name: 'Trening 1 FBW (Quad Dominant)',
            cardio: 'Bike 15 min',
            color: 'from-blue-500 to-cyan-500',
            bgColor: 'bg-gradient-to-br from-blue-500 to-cyan-500',
            exercises: [
                { name: 'Zercher Squat (z kettlami na barkach)', sets: 4, reps: 10, tempo: '3010', rest: 90, technique: 'Ramping' },
                { name: 'Military Press (Wyciskanie sztangi żołnierskie)', sets: 4, reps: 8, tempo: '3010', rest: 90, technique: 'Ramping' },
                { name: 'Single Arm Cable Row (Wiosłowanie jednorącz)', sets: 3, reps: '15/arm', tempo: '2010', rest: 75 },
                { name: 'Finger Support (Wspięcia na palce)', sets: 3, reps: 10, tempo: '4010', rest: 75 },
                { name: 'Dips (Dipy na klatkę)', sets: 3, reps: 8, tempo: '3010', rest: 75 },
                { name: 'Barbell Machine Pull (podchwyt)', sets: 3, reps: 15, tempo: '2011', rest: 60 },
                { name: 'Ab Roller (Brzuch z kółkiem)', sets: 3, reps: 'max', tempo: '4010', rest: 60 },
                { name: 'Zottman Curl (Biceps + Przedramię)', sets: 3, reps: 10, tempo: '4010', rest: 60 }
            ]
        },
        {
            id: 2,
            name: 'Trening 2 FBW (Posterior Chain)',
            cardio: 'Walk 15 min',
            color: 'from-purple-500 to-pink-500',
            bgColor: 'bg-gradient-to-br from-purple-500 to-pink-500',
            exercises: [
                { name: 'Pull Up (Podciąganie nachwytem)', sets: 4, reps: 'max', tempo: '2010', rest: 90, technique: 'szeroki chwyt' },
                { name: 'DB Bench Press with Pause', sets: 4, reps: 8, tempo: '32X0', rest: 90 },
                { name: 'Single Arm DB Row (w podparciu)', sets: 3, reps: '10/arm', tempo: '2010', rest: 75 },
                { name: 'Sledge (Sanki + wspięcia)', sets: 3, reps: '2 odl.+12', tempo: '4010', rest: 75 },
                { name: 'Walking Steps (Wykroki)', sets: 3, reps: '12/leg', tempo: '2010', rest: 75 },
                { name: 'DB Cable Flies (Rozpiętki)', sets: 3, reps: 15, tempo: '3010', rest: 60 },
                { name: 'Standing DB Triceps Extension', sets: 3, reps: 8, tempo: '4010', rest: 60 }
            ]
        },
        {
            id: 3,
            name: 'Trening 3 FBW (Chest Dominant)',
            cardio: 'Bike 15 min',
            color: 'from-orange-500 to-red-500',
            bgColor: 'bg-gradient-to-br from-orange-500 to-red-500',
            exercises: [
                { name: 'Barbell Bench Press', sets: 4, reps: 6, tempo: '4010', rest: 90 },
                { name: 'Pull Up (Podciąganie podchwytem)', sets: 4, reps: 'max', tempo: '2010', rest: 90 },
                { name: 'Incline DB Flies (30 stopni)', sets: 3, reps: 12, tempo: '3010', rest: 75 },
                { name: 'Single Leg Curl (jednonóż)', sets: 3, reps: '8/leg', tempo: '4010', rest: 75 },
                { name: 'Seated Cable Row', sets: 4, reps: 15, tempo: '2011', rest: 75 },
                { name: 'Side Plank (obie strony)', sets: 3, reps: 'max/side', tempo: 'N/A', rest: 60 },
                { name: 'DB Cuban Press', sets: 3, reps: 10, tempo: '3030', rest: 60 },
                { name: 'DB Incline Biceps Curl', sets: 3, reps: 10, tempo: '3010', rest: 60 }
            ]
        },
        {
            id: 4,
            name: 'Trening 4 FBW (Glutes + Hamstrings)',
            cardio: 'Walk 15 min',
            color: 'from-green-500 to-emerald-500',
            bgColor: 'bg-gradient-to-br from-green-500 to-emerald-500',
            exercises: [
                { name: 'Incline Bench Press', sets: 4, reps: 12, tempo: '3010', rest: 90, technique: 'Ramping' },
                { name: 'Wide Grip Military Press', sets: 3, reps: 8, tempo: '3010', rest: 90 },
                { name: 'Bending Legs Curl (jednonóż)', sets: 3, reps: '8/leg', tempo: '4010', rest: 75 },
                { name: 'Legs Extension (na suwnicy)', sets: 4, reps: 10, tempo: '2012', rest: 75 },
                { name: 'Renegade Row', sets: 4, reps: '8/side', tempo: '2010', rest: 75 },
                { name: 'DB Lateral Raise', sets: 3, reps: 15, tempo: '3030', rest: 60 },
                { name: 'Cable Triceps Pressdown', sets: 3, reps: 25, tempo: '2011', rest: 60 },
                { name: 'Leg Raise From Hang', sets: 4, reps: 15, tempo: '2010', rest: 60 }
            ]
        }
    ];

    useEffect(() => {
        let interval;
        if (isTimerRunning) {
            interval = setInterval(() => {
                setElapsedTime(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isTimerRunning]);

    useEffect(() => {
        let interval;
        if (isRestTimerRunning) {
            interval = setInterval(() => {
                setRestTime(prev => {
                    if (prev <= 0) {
                        setIsRestTimerRunning(false);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isRestTimerRunning]);

    // Track active time (time when not resting)
    useEffect(() => {
        let interval;
        if (isTimerRunning && !isRestTimerRunning) {
            interval = setInterval(() => {
                setActiveTime(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isTimerRunning, isRestTimerRunning]);

    // Save to localStorage
    useEffect(() => {
        localStorage.setItem('darkMode', JSON.stringify(darkMode));
    }, [darkMode]);

    useEffect(() => {
        localStorage.setItem('workoutHistory', JSON.stringify(workoutHistory));
    }, [workoutHistory]);

    const formatTime = (seconds) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const calculateTonnage = () => {
        let total = 0;
        exerciseResults.forEach(result => {
            if (result.weight && result.completed) {
                const exercise = selectedWorkout.exercises[result.exerciseIndex];
                const reps = typeof exercise.reps === 'string' ?
                    parseInt(exercise.reps.match(/\d+/)?.[0] || 0) : exercise.reps;
                total += parseFloat(result.weight) * exercise.sets * reps;
            }
        });
        return total.toFixed(0);
    };

    const calculateCalories = () => {
        // Rough estimation: 5 calories per minute of active training
        return Math.round((activeTime / 60) * 5);
    };

    const getWeightHistory = (exerciseName) => {
        // Get last 5 weights for this exercise from workout history
        return workoutHistory
            .filter(w => w.exerciseName === exerciseName)
            .slice(-5)
            .map(w => parseFloat(w.weight));
    };

    const getExerciseStats = () => {
        const stats = {};
        workoutHistory.forEach(entry => {
            if (!stats[entry.exerciseName]) {
                stats[entry.exerciseName] = {
                    name: entry.exerciseName,
                    maxWeight: entry.weight,
                    totalSessions: 1,
                    history: [{ weight: entry.weight, date: entry.date }]
                };
            } else {
                stats[entry.exerciseName].maxWeight = Math.max(stats[entry.exerciseName].maxWeight, entry.weight);
                stats[entry.exerciseName].totalSessions++;
                stats[entry.exerciseName].history.push({ weight: entry.weight, date: entry.date });
            }
        });
        return Object.values(stats);
    };

    // Generate weight options from 0.5kg to 100kg in 0.5kg increments
    const generateWeightOptions = () => {
        const options = [];
        for (let i = 0.5; i <= 100; i += 0.5) {
            options.push(i);
        }
        return options;
    };

    const weightOptions = generateWeightOptions();

    const startWorkout = (workout) => {
        console.log('startWorkout called with:', workout.name);
        setSelectedWorkout(workout);
        setIsWorkoutActive(true);
        setCurrentExerciseIndex(0);
        setElapsedTime(0);
        setActiveTime(0);
        setIsTimerRunning(true);
        setExerciseResults([]);
        setShowSummary(false);
        setRestTime(0);
        setIsRestTimerRunning(false);
        setShowStats(false); // Make sure stats is closed
        console.log('Workout started, showStats set to false');
    };

    const handleNextExercise = () => {
        // Validate: must have completion status, and if completed=true must have weight
        if (isCompleted === null || (isCompleted === true && !currentWeight)) {
            return;
        }

        const currentExercise = selectedWorkout.exercises[currentExerciseIndex];
        const result = {
            exerciseIndex: currentExerciseIndex,
            weight: currentWeight,
            completed: isCompleted
        };

        // Save to history only if completed with weight
        if (currentWeight && isCompleted === true) {
            const newEntry = {
                exerciseName: currentExercise.name,
                weight: parseFloat(currentWeight),
                date: new Date().toISOString(),
                workoutName: selectedWorkout.name,
                sets: currentExercise.sets,
                reps: currentExercise.reps
            };
            setWorkoutHistory(prev => [...prev, newEntry]);
        }

        setExerciseResults([...exerciseResults, result]);
        setCurrentWeight('');
        setIsCompleted(null);

        if (currentExerciseIndex < selectedWorkout.exercises.length - 1) {
            setCurrentExerciseIndex(currentExerciseIndex + 1);
            // Reset rest timer but don't auto-start
            setRestTime(0);
            setIsRestTimerRunning(false);
        } else {
            setIsTimerRunning(false);
            setShowSummary(true);
        }
    };

    const handleTouchStart = (e) => {
        setTouchEnd(null);
        setTouchStart(e.targetTouches[0].clientX);
    };

    const handleTouchMove = (e) => {
        setTouchEnd(e.targetTouches[0].clientX);
    };

    const handleTouchEnd = () => {
        if (!touchStart || !touchEnd) return;
        const distance = touchStart - touchEnd;
        const isLeftSwipe = distance > 50;

        // Check validation before swiping
        if (isLeftSwipe && isCompleted !== null && (isCompleted === false || currentWeight)) {
            handleNextExercise();
        }
    };

    const startRestTimer = () => {
        const currentExercise = selectedWorkout.exercises[currentExerciseIndex];
        setRestTime(currentExercise.rest);
        setIsRestTimerRunning(true);
    };

    const stopRestTimer = () => {
        setIsRestTimerRunning(false);
        setRestTime(0);
    };

    const resetWorkout = () => {
        console.log('resetWorkout called');
        setSelectedWorkout(null);
        setIsWorkoutActive(false);
        setCurrentExerciseIndex(0);
        setElapsedTime(0);
        setActiveTime(0);
        setIsTimerRunning(false);
        setExerciseResults([]);
        setCurrentWeight('');
        setIsCompleted(null);
        setShowSummary(false);
        setRestTime(0);
        setIsRestTimerRunning(false);
        setShowStats(false); // Make sure stats is closed
        console.log('Workout reset completed');
    };

    // ===== RENDER LOGIC =====
    console.log('Render - showStats:', showStats, 'showSummary:', showSummary, 'isWorkoutActive:', isWorkoutActive);

    // 1. STATS SCREEN - Check FIRST
    if (showStats) {
        const exerciseStats = getExerciseStats();
        console.log('Rendering Stats screen');
        console.log('Stats - workoutHistory:', workoutHistory);
        console.log('Stats - exerciseStats:', exerciseStats);

        return (
            <div className={`min-h-screen ${darkMode ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900' : 'bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900'} p-4`}>
                <div className="max-w-4xl mx-auto pt-8 pb-8">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-white">📊 Statystyki</h1>
                            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-300'} mt-1`}>
                                Wszystkie ćwiczenia • {workoutHistory.length} sesji zapisanych
                            </p>
                        </div>
                        <button
                            onClick={() => {
                                console.log('Closing stats, setting showStats to false');
                                setShowStats(false);
                            }}
                            className={`${darkMode ? 'bg-gray-700 text-white' : 'bg-white/20 text-white'} px-6 py-3 rounded-full font-semibold backdrop-blur-sm hover:scale-105 transition-all`}
                        >
                            ← Powrót
                        </button>
                    </div>

                    {exerciseStats.length === 0 ? (
                        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl p-8 text-center`}>
                            <div className="text-6xl mb-4">💪</div>
                            <p className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'} mb-3`}>
                                Brak danych treningowych
                            </p>
                            <p className={`text-base ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-2`}>
                                Rozpocznij trening i ukończ ćwiczenia z ciężarem!
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {exerciseStats.map((stat, idx) => {
                                const sortedHistory = [...stat.history].sort((a, b) => new Date(b.date) - new Date(a.date));
                                const maxWeight = Math.max(...sortedHistory.map(h => h.weight));
                                const lastWorkout = sortedHistory[0];

                                return (
                                    <div key={idx} className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6`}>
                                        <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'} mb-4`}>
                                            {stat.name}
                                        </h3>
                                        <div className="grid grid-cols-3 gap-3 mb-4">
                                            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-3 text-center">
                                                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Ostatni</p>
                                                <p className="text-xl font-bold text-purple-600">{lastWorkout.weight} kg</p>
                                            </div>
                                            <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-3 text-center">
                                                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Max</p>
                                                <p className="text-xl font-bold text-green-600">{maxWeight} kg</p>
                                            </div>
                                            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3 text-center">
                                                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Sesje</p>
                                                <p className="text-xl font-bold text-blue-600">{stat.totalSessions}</p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // 2. SUMMARY SCREEN
    if (showSummary) {
        console.log('Rendering summary screen');
        console.log('exerciseResults:', exerciseResults);
        console.log('selectedWorkout:', selectedWorkout);

        let tonnage = 0;
        try {
            tonnage = calculateTonnage();
        } catch (error) {
            console.error('Error calculating tonnage:', error);
            tonnage = 0;
        }

        let calories = 0;
        try {
            calories = calculateCalories();
        } catch (error) {
            console.error('Error calculating calories:', error);
            calories = 0;
        }

        return (
            <div className={`min-h-screen ${darkMode ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900' : 'bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900'} p-4`}>
                <div className="max-w-md mx-auto">
                    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl p-6 mt-8`}>
                        <div className="text-center mb-6">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Check className="w-12 h-12 text-green-600" />
                            </div>
                            <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'} mb-2`}>Trening Ukończony!</h2>
                            <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>{selectedWorkout.name}</p>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 gap-3 mb-6">
                            <div className="bg-purple-50 dark:bg-purple-900/30 rounded-xl p-4 text-center">
                                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Czas całkowity</p>
                                <p className="text-2xl font-bold text-purple-600">{formatTime(elapsedTime)}</p>
                            </div>
                            <div className="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-4 text-center">
                                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Czas aktywny</p>
                                <p className="text-2xl font-bold text-blue-600">{formatTime(activeTime)}</p>
                            </div>
                            <div className="bg-orange-50 dark:bg-orange-900/30 rounded-xl p-4 text-center">
                                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Tonnage</p>
                                <p className="text-2xl font-bold text-orange-600">{tonnage} kg</p>
                            </div>
                            <div className="bg-red-50 dark:bg-red-900/30 rounded-xl p-4 text-center">
                                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Kalorie</p>
                                <p className="text-2xl font-bold text-red-600">~{calories} kcal</p>
                            </div>
                        </div>

                        <div className="space-y-3 mb-6">
                            <h3 className={`font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-3`}>Podsumowanie ćwiczeń:</h3>
                            {exerciseResults.map((result, idx) => {
                                const exercise = selectedWorkout.exercises[result.exerciseIndex];
                                const weightHistory = getWeightHistory(exercise.name);
                                const hasImproved = weightHistory.length > 0 && result.weight &&
                                    parseFloat(result.weight) > Math.max(...weightHistory);

                                return (
                                    <div key={idx} className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-3 border ${darkMode ? 'border-gray-600' : 'border-gray-200'}`}>
                                        <div className="flex justify-between items-start mb-2">
                                            <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-800'} text-sm flex-1`}>
                                                {exercise.name}
                                                {hasImproved && <span className="ml-2 text-xs bg-green-500 text-white px-2 py-1 rounded-full">🔥 PR!</span>}
                                            </p>
                                            {result.completed === true ? (
                                                <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                                            ) : result.completed === false ? (
                                                <X className="w-5 h-5 text-red-600 flex-shrink-0" />
                                            ) : null}
                                        </div>
                                        <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-2">
                                            <span>{exercise.sets} serie × {exercise.reps} powtórzeń</span>
                                            {result.weight && <span className="font-semibold text-purple-600">{result.weight} kg</span>}
                                        </div>
                                        {/* Mini weight chart */}
                                        {weightHistory.length > 0 && result.weight && (
                                            <div className="flex items-end gap-1 h-8 mt-2">
                                                {weightHistory.map((w, i) => (
                                                    <div
                                                        key={i}
                                                        className="flex-1 bg-purple-300 dark:bg-purple-600 rounded-t"
                                                        style={{ height: `${(w / Math.max(...weightHistory, parseFloat(result.weight))) * 100}%` }}
                                                        title={`${w}kg`}
                                                    />
                                                ))}
                                                <div
                                                    className="flex-1 bg-green-500 rounded-t"
                                                    style={{ height: `${(parseFloat(result.weight) / Math.max(...weightHistory, parseFloat(result.weight))) * 100}%` }}
                                                    title={`${result.weight}kg (dzisiaj)`}
                                                />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div className={`${darkMode ? 'bg-blue-900/30' : 'bg-blue-50'} rounded-lg p-4 mb-6`}>
                            <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                <span className="font-semibold">Cardio:</span> {selectedWorkout.cardio}
                            </p>
                        </div>

                        <button
                            onClick={resetWorkout}
                            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-4 rounded-xl font-semibold text-lg hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg"
                        >
                            Zakończ Trening
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!isWorkoutActive) {
        return (
            <div className={`min-h-screen ${darkMode ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900' : 'bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900'} p-4`}>
                <div className="max-w-2xl mx-auto pt-8">
                    <div className="flex justify-end mb-4 gap-2">
                        <button
                            onClick={() => {
                                console.log('Stats button clicked');
                                console.log('Current workoutHistory:', workoutHistory);
                                setShowStats(true);
                            }}
                            className={`${darkMode ? 'bg-gray-700 text-white' : 'bg-white/20 text-white'} px-4 py-2 rounded-full font-semibold backdrop-blur-sm hover:scale-105 transition-all`}
                        >
                            📊 Statystyki
                        </button>
                        <button
                            onClick={() => setDarkMode(!darkMode)}
                            className={`${darkMode ? 'bg-gray-700 text-yellow-400' : 'bg-white/20 text-white'} px-4 py-2 rounded-full font-semibold backdrop-blur-sm hover:scale-105 transition-all`}
                        >
                            {darkMode ? '☀️ Light' : '🌙 Dark'}
                        </button>
                    </div>

                    <div className="text-center mb-8">
                        <h1 className="text-4xl font-bold text-white mb-2">💪 Gym Tracker</h1>
                        <p className={darkMode ? 'text-gray-400' : 'text-purple-200'}>Wybierz swój trening</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {workouts.map((workout) => (
                            <button
                                key={workout.id}
                                onClick={() => startWorkout(workout)}
                                className={`${workout.bgColor} rounded-2xl shadow-xl p-6 hover:shadow-2xl transition-all hover:scale-105 active:scale-95 text-white min-h-[200px] flex flex-col justify-between`}
                            >
                                <div className="text-left">
                                    <div className="text-3xl font-bold mb-2">T{workout.id}</div>
                                    <h3 className="text-base font-bold mb-3 leading-tight">{workout.name}</h3>
                                    <p className="text-sm opacity-90">{workout.exercises.length} ćwiczeń</p>
                                    <p className="text-xs opacity-80 mt-2">{workout.cardio}</p>
                                </div>
                                <div className="flex justify-end mt-4">
                                    <div className="bg-white/20 backdrop-blur-sm rounded-full p-2">
                                        <ChevronRight className="w-5 h-5" />
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    const currentExercise = selectedWorkout?.exercises[currentExerciseIndex];

    return (
        <div
            className={`min-h-screen ${darkMode ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900' : 'bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900'} p-4`}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            <div className="max-w-md mx-auto">
                {/* Header with Timer */}
                <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl p-6 mb-4 mt-4`}>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{selectedWorkout.name}</h2>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setDarkMode(!darkMode)}
                                className={`${darkMode ? 'text-yellow-400' : 'text-gray-600'} hover:scale-110 transition-all text-xl`}
                                title="Zmień tryb"
                            >
                                {darkMode ? '☀️' : '🌙'}
                            </button>
                            <button
                                onClick={() => {
                                    const shouldExit = window.confirm('Czy na pewno chcesz wyjść z treningu? Postęp zostanie utracony.');
                                    if (shouldExit) {
                                        console.log('User confirmed exit, calling resetWorkout');
                                        resetWorkout();
                                    } else {
                                        console.log('User cancelled exit');
                                    }
                                }}
                                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold transition-all active:scale-95"
                                title="Wyjdź z treningu"
                            >
                                Wyjdź
                            </button>
                            {/* Alternative simple exit button for testing */}
                            <button
                                onClick={() => {
                                    console.log('Simple exit button clicked');
                                    resetWorkout();
                                }}
                                className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-2 rounded-lg text-sm font-semibold transition-all"
                                title="Wyjdź bez pytania"
                            >
                                ✕
                            </button>
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl p-4 text-white">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm opacity-90">Czas treningu</p>
                                <p className="text-3xl font-bold">{formatTime(elapsedTime)}</p>
                                <p className="text-xs opacity-75 mt-1">Aktywny: {formatTime(activeTime)}</p>
                            </div>
                            <button
                                onClick={() => setIsTimerRunning(!isTimerRunning)}
                                className="bg-white/20 backdrop-blur-sm rounded-full p-3 hover:bg-white/30 transition-all"
                            >
                                {isTimerRunning ? (
                                    <Pause className="w-6 h-6" />
                                ) : (
                                    <Play className="w-6 h-6" />
                                )}
                            </button>
                        </div>
                    </div>

                    <div className="flex justify-between items-center mt-4 text-sm text-gray-600 dark:text-gray-400">
                        <span>Ćwiczenie {currentExerciseIndex + 1}/{selectedWorkout.exercises.length}</span>
                        <div className="flex gap-1">
                            {selectedWorkout.exercises.map((_, idx) => (
                                <div
                                    key={idx}
                                    className={`w-2 h-2 rounded-full ${
                                        idx < currentExerciseIndex
                                            ? 'bg-green-500'
                                            : idx === currentExerciseIndex
                                                ? 'bg-purple-500'
                                                : darkMode ? 'bg-gray-600' : 'bg-gray-300'
                                    }`}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Rest Timer */}
                {restTime > 0 && (
                    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl p-6 mb-4`}>
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <Timer className="w-5 h-5 text-orange-500" />
                                <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Rest Timer</h3>
                            </div>
                            <button
                                onClick={stopRestTimer}
                                className="text-red-500 hover:text-red-700 text-sm font-semibold"
                            >
                                Pomiń
                            </button>
                        </div>

                        <div className={`rounded-xl p-6 text-center ${
                            restTime <= 10 ? 'bg-red-100 dark:bg-red-900/30' : 'bg-orange-100 dark:bg-orange-900/30'
                        }`}>
                            <p className={`text-5xl font-bold ${
                                restTime <= 10 ? 'text-red-600' : 'text-orange-600'
                            }`}>
                                {Math.floor(restTime / 60)}:{(restTime % 60).toString().padStart(2, '0')}
                            </p>
                            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mt-2`}>
                                {isRestTimerRunning ? 'Odpoczywaj...' : 'Czas zatrzymany'}
                            </p>
                        </div>

                        <div className="flex gap-2 mt-4">
                            <button
                                onClick={() => setIsRestTimerRunning(!isRestTimerRunning)}
                                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-semibold transition-all"
                            >
                                {isRestTimerRunning ? <Pause className="w-5 h-5 mx-auto" /> : <Play className="w-5 h-5 mx-auto" />}
                            </button>
                            <button
                                onClick={() => setRestTime(prev => prev + 10)}
                                className={`flex-1 ${darkMode ? 'bg-gray-700 text-white' : 'bg-gray-200 text-gray-700'} hover:bg-gray-300 py-3 rounded-xl font-semibold transition-all`}
                            >
                                +10s
                            </button>
                        </div>
                    </div>
                )}

                {/* Start Rest Timer Button (when not running) */}
                {!isRestTimerRunning && restTime === 0 && (
                    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl p-4 mb-4`}>
                        <button
                            onClick={startRestTimer}
                            className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 rounded-xl font-semibold hover:from-orange-600 hover:to-red-600 transition-all flex items-center justify-center gap-2"
                        >
                            <Timer className="w-5 h-5" />
                            Start Rest Timer ({currentExercise.rest}s)
                        </button>
                    </div>
                )}

                {/* Current Exercise Card */}
                <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl p-6 mb-4`}>
                    <h3 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'} mb-6`}>{currentExercise.name}</h3>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-purple-50 dark:bg-purple-900/30 rounded-xl p-4 text-center">
                            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Serie</p>
                            <p className="text-3xl font-bold text-purple-600">{currentExercise.sets}</p>
                        </div>
                        <div className="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-4 text-center">
                            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Powtórzenia</p>
                            <p className="text-3xl font-bold text-blue-600">{currentExercise.reps}</p>
                        </div>
                        <div className="bg-green-50 dark:bg-green-900/30 rounded-xl p-4 text-center">
                            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Tempo</p>
                            <p className="text-2xl font-bold text-green-600">{currentExercise.tempo}</p>
                        </div>
                        <div className="bg-orange-50 dark:bg-orange-900/30 rounded-xl p-4 text-center">
                            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Rest</p>
                            <p className="text-2xl font-bold text-orange-600">{currentExercise.rest}s</p>
                        </div>
                    </div>

                    {currentExercise.technique && (
                        <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-700 rounded-xl p-3 mb-6">
                            <p className={`text-sm font-semibold ${darkMode ? 'text-yellow-400' : 'text-yellow-800'}`}>
                                Technika: {currentExercise.technique}
                            </p>
                        </div>
                    )}

                    {/* Weight Input */}
                    <div className="mb-4">
                        <label className={`block text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                            Obciążenie (kg)
                        </label>

                        {/* iOS-style Weight Picker */}
                        <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-100'} rounded-xl p-4 overflow-hidden`}>
                            <div className="relative h-32 overflow-y-auto snap-y snap-mandatory scrollbar-hide">
                                <div className="absolute inset-0 pointer-events-none">
                                    <div className="absolute top-1/2 left-0 right-0 h-12 -translate-y-1/2 border-y-2 border-purple-500/30 bg-purple-500/5" />
                                </div>
                                <div className="py-10">
                                    {weightOptions.map((weight) => (
                                        <button
                                            key={weight}
                                            onClick={() => setCurrentWeight(weight.toString())}
                                            className={`w-full py-3 text-center transition-all snap-center ${
                                                parseFloat(currentWeight) === weight
                                                    ? 'text-2xl font-bold text-purple-600 scale-110'
                                                    : darkMode
                                                        ? 'text-lg text-gray-400 hover:text-gray-200'
                                                        : 'text-lg text-gray-600 hover:text-gray-800'
                                            }`}
                                        >
                                            {weight} kg
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Current Selection Display */}
                            <div className="mt-4 text-center">
                                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Wybrano:</p>
                                <p className="text-3xl font-bold text-purple-600">
                                    {currentWeight || '0'} kg
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Completion Status */}
                    <div className="mb-6">
                        <p className={`block text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-3`}>
                            Wykonanie
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setIsCompleted(true)}
                                className={`flex-1 py-3 rounded-xl font-semibold transition-all ${
                                    isCompleted === true
                                        ? 'bg-green-500 text-white shadow-lg scale-105'
                                        : darkMode
                                            ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                <Check className="w-5 h-5 inline mr-2" />
                                Wykonane
                            </button>
                            <button
                                onClick={() => setIsCompleted(false)}
                                className={`flex-1 py-3 rounded-xl font-semibold transition-all ${
                                    isCompleted === false
                                        ? 'bg-red-500 text-white shadow-lg scale-105'
                                        : darkMode
                                            ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                <X className="w-5 h-5 inline mr-2" />
                                Pominięte
                            </button>
                        </div>
                    </div>

                    {/* Swipe Indicator */}
                    <div className={`text-center text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-4`}>
                        {isCompleted === null
                            ? '⚠️ Wybierz status wykonania'
                            : isCompleted === true && !currentWeight
                                ? '⚠️ Podaj ciężar dla wykonanego ćwiczenia'
                                : '👈 Przesuń w lewo lub kliknij poniżej'}
                    </div>

                    {/* Next Button */}
                    <button
                        onClick={handleNextExercise}
                        disabled={isCompleted === null || (isCompleted === true && !currentWeight)}
                        className={`w-full py-4 rounded-xl font-bold text-lg transition-all shadow-lg ${
                            (isCompleted !== null && (isCompleted === false || currentWeight))
                                ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 active:scale-95'
                                : darkMode
                                    ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                    >
                        {currentExerciseIndex < selectedWorkout.exercises.length - 1 ? (
                            <>
                                Następne ćwiczenie
                                <ChevronRight className="w-6 h-6 inline ml-2" />
                            </>
                        ) : (
                            <>
                                Zakończ trening
                                <Check className="w-6 h-6 inline ml-2" />
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WorkoutApp;