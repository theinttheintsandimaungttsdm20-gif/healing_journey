import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Switch,
  ScrollView,
} from 'react-native';
import { Accelerometer } from 'expo-sensors';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Audio } from 'expo-av';
import { BREATHING_MODES } from '../constants/breathingModes';
import { COLORS } from '../constants/colors';

// --- Helper function to format seconds into MM:SS ---
const formatTime = (totalSeconds) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(
    2,
    '0'
  )}`;
};

// --- Main Component: Manages which view to show ---
const BreatheScreen = () => {
  const [currentView, setCurrentView] = useState('selection'); // 'selection', 'exercise', 'results'
  const [activeMode, setActiveMode] = useState(null);
  const [sessionResults, setSessionResults] = useState(null);

  const handleSelectMode = (mode) => {
    setActiveMode(mode);
    setCurrentView('exercise');
  };

  const handleFinishSession = (results) => {
    setSessionResults(results);
    setCurrentView('results');
  };

  const handleReset = () => {
    setActiveMode(null);
    setSessionResults(null);
    setCurrentView('selection');
  };

  if (currentView === 'exercise') {
    return <ExerciseView mode={activeMode} onFinish={handleFinishSession} />;
  }

  if (currentView === 'results') {
    return <ResultsView results={sessionResults} onReset={handleReset} />;
  }

  return <ModeSelectionView onSelectMode={handleSelectMode} />;
};

// --- Visually Appealing Card Component
const ModeCard = ({ mode, onPress }) => {
  const phaseIcons = {
    inhale: 'arrow-up-outline',
    hold: 'pause-outline',
    exhale: 'arrow-down-outline',
    sec_inhale: 'arrow-up-outline',
    sec_hold: 'pause-outline',
  };

  return (
    <TouchableOpacity style={styles.modeButton} onPress={onPress}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTextContainer}>
          <Text style={styles.modeTitle}>{mode.title}</Text>
          <Text style={styles.modeDescription}>{mode.description}</Text>
        </View>
        <Ionicons
          name="chevron-forward-outline"
          size={24}
          color={COLORS.primary}
        />
      </View>
      {mode.timings && (
        <View style={styles.timingsContainer}>
          {Object.entries(mode.timings).map(([key, value]) => (
            <View key={key} style={styles.timingItem}>
              <Ionicons
                name={phaseIcons[key] || 'time-outline'}
                size={20}
                color={COLORS.text}
              />
              <Text style={styles.timingText}>{`${value}s`}</Text>
            </View>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
};

// --- Mode Selection UI
const ModeSelectionView = ({ onSelectMode }) => {
  const [isSensorEnabled, setIsSensorEnabled] = useState(false);
  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContentContainer}>
      <Text style={styles.title}>Choose Your Exercise</Text>
      <View style={styles.sensorToggleContainer}>
        <Text style={styles.sensorToggleLabel}>Use Physical Sensor</Text>
        <Switch
          trackColor={{ false: COLORS.grey, true: COLORS.accent }}
          thumbColor={isSensorEnabled ? COLORS.primary : COLORS.white}
          onValueChange={() =>
            setIsSensorEnabled((previousState) => !previousState)
          }
          value={isSensorEnabled}
        />
      </View>
      <Text style={styles.sensorToggleDescription}>
        Place the phone on your belly to guide the exercise with your breath.
      </Text>
      {BREATHING_MODES.map((mode) => (
        <ModeCard
          key={mode.id}
          mode={mode}
          onPress={() => onSelectMode({ ...mode, useSensor: isSensorEnabled })}
        />
      ))}
    </ScrollView>
  );
};

// --- Helper Map
const phaseNameMap = {
  inhale: 'Inhale',
  hold: 'Hold',
  exhale: 'Exhale',
  sec_inhale: 'Inhale',
  sec_hold: 'Hold',
};

// --- The Core Exercise UI and Logic 
const ExerciseView = ({ mode, onFinish }) => {
  const { timings, useSensor } = mode;
  const [phase, setPhase] = useState('Get Ready');
  const [countdown, setCountdown] = useState(3);
  const [cycleIndex, setCycleIndex] = useState(null);
  const [lapCount, setLapCount] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [showSensorTip, setShowSensorTip] = useState(false);

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const sound = useRef(new Audio.Sound());
  const isBreathingIn = useRef(false);

  // Sound loading logic
  useEffect(() => {
    const soundInstance = sound.current;
    const loadSound = async () => {
      try {
        await soundInstance.loadAsync(require('../assets/sound.mp4'));
      } catch (error) {
        console.error('Error loading sound', error);
      }
    };
    loadSound();
    return () => {
      soundInstance.unloadAsync();
    };
  }, []);

  // Session timer logic
  useEffect(() => {
    if (phase === 'Get Ready' || phase === 'Listening...') return;
    const timer = setInterval(() => setElapsedTime((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [phase]);

  const playSound = useCallback(async () => {
    try {
      await sound.current.setStatusAsync({
        shouldPlay: true,
        positionMillis: 5000,
      });
    } catch (error) {
      console.error('Error playing sound', error);
    }
  }, []);

  const cycleOrder = useMemo(() => Object.keys(timings || {}), [timings]);
  const inhaleAnimation = useCallback(
    (d) =>
      Animated.timing(scaleAnim, {
        toValue: 1.5,
        duration: d * 1000,
        useNativeDriver: true,
      }).start(),
    [scaleAnim]
  );
  const exhaleAnimation = useCallback(
    (d) =>
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: d * 1000,
        useNativeDriver: true,
      }).start(),
    [scaleAnim]
  );

  // Timer-based logic
  useEffect(() => {
    if (useSensor || phase === 'Get Ready' || cycleIndex === null) return;
    const currentPhaseKey = cycleOrder[cycleIndex];
    const duration = timings[currentPhaseKey];
    setPhase(phaseNameMap[currentPhaseKey]);
    playSound();
    if (currentPhaseKey.includes('inhale')) inhaleAnimation(duration);
    else if (currentPhaseKey.includes('exhale')) exhaleAnimation(duration);
    const cycleTimer = setTimeout(() => {
      setCycleIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % cycleOrder.length;
        if (nextIndex === 0) setLapCount((laps) => laps + 1);
        return nextIndex;
      });
    }, duration * 1000);
    return () => clearTimeout(cycleTimer);
  }, [
    cycleIndex,
    useSensor,
    cycleOrder,
    timings,
    phase,
    inhaleAnimation,
    exhaleAnimation,
    playSound,
  ]);

// Sensor Logic
  useEffect(() => {
    if (!useSensor || phase === 'Get Ready') return;

    let subscription;
    let tipTimer;
    if (phase === 'Listening...') {
      tipTimer = setTimeout(() => setShowSensorTip(true), 5000);
    }

    // Per-session baseline + smoothing
    let baselineZ = null;
    let buf = []; // small moving average buffer
    let phaseStart = Date.now();

    // Use your mode timings when available; fall back to sensible defaults
    const inhaleDur = timings?.inhale ?? timings?.sec_inhale ?? 4;
    const exhaleDur = timings?.exhale ?? 5;
    const MAX_INHALE_MS = inhaleDur * 1000 * 1.6; // timeout fallback
    const MAX_EXHALE_MS = exhaleDur * 1000 * 1.6;

    const INHALE_ON = 0.08; // hysteresis thresholds on the delta
    const EXHALE_ON = -0.08;

    const resetPhaseTimer = () => {
      phaseStart = Date.now();
    };

    const setInhale = () => {
      isBreathingIn.current = true;
      setPhase('Inhale');
      setShowSensorTip(false);
      playSound();
      inhaleAnimation(inhaleDur);
      resetPhaseTimer();
    };

    const setExhale = () => {
      isBreathingIn.current = false;
      setPhase('Exhale');
      playSound();
      exhaleAnimation(exhaleDur);
      setLapCount((laps) => laps + 1);
      resetPhaseTimer();
    };

    Accelerometer.setUpdateInterval(100);
    subscription = Accelerometer.addListener(({ z }) => {
      // Calibrate first ~10 samples
      if (baselineZ === null) {
        buf.push(z);
        if (buf.length >= 10) {
          baselineZ = buf.reduce((a, b) => a + b, 0) / buf.length;
          buf = [];
        }
        return;
      }

      // Smooth the delta
      const delta = z - baselineZ;
      buf.push(delta);
      if (buf.length > 5) buf.shift();
      const avg = buf.reduce((a, b) => a + b, 0) / buf.length;

      const now = Date.now();

      // Threshold transitions (with hysteresis)
      if (!isBreathingIn.current && avg > INHALE_ON) {
        setInhale();
      } else if (isBreathingIn.current && avg < EXHALE_ON) {
        setExhale();
      } else {
        // Time-based fallbacks to prevent getting stuck
        if (isBreathingIn.current && now - phaseStart > MAX_INHALE_MS) {
          setExhale();
        } else if (
          !isBreathingIn.current &&
          phase !== 'Listening...' &&
          now - phaseStart > MAX_EXHALE_MS
        ) {
          setInhale();
        }
      }
    });

    return () => {
      subscription && subscription.remove();
      tipTimer && clearTimeout(tipTimer);
    };
  }, [useSensor, phase, inhaleAnimation, exhaleAnimation, playSound, timings]);

  // "Get Ready" countdown logic
  useEffect(() => {
    if (phase !== 'Get Ready') return;
    const readyTimer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(readyTimer);
          if (useSensor) {
            setPhase('Listening...');
          } else {
            setCycleIndex(0);
            setPhase(''); // Allow the timer effect to start
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(readyTimer);
  }, [phase, useSensor]);

  const getInstruction = () => {
    if (phase === 'Get Ready') return countdown;
    if (useSensor) {
      if (phase === 'Listening...') return 'Listening...';
      if (['Inhale', 'Exhale', 'Hold'].includes(phase)) return phase; // <-- show live label
      if (showSensorTip) return 'Breathe deeper into your belly';
      return '';
    }
    return phase;
  };

  return (
    <View style={styles.exerciseContainer}>
      <View style={styles.exerciseHeader}>
        <Text style={styles.exerciseTitle}>{mode.title}</Text>
        <Text style={styles.exerciseTimer}>{formatTime(elapsedTime)}</Text>
      </View>
      <View style={styles.exerciseContent}>
        <Animated.View
          style={[styles.circle, { transform: [{ scale: scaleAnim }] }]}>
          <Text style={styles.instructionText}>{getInstruction()}</Text>
        </Animated.View>
      </View>
      <TouchableOpacity
        style={styles.finishButton}
        onPress={() => onFinish({ laps: lapCount, time: elapsedTime })}>
        <Text style={styles.finishButtonText}>Finish Session</Text>
      </TouchableOpacity>
    </View>
  );
};


const ResultsView = ({ results, onReset }) => {
  return (
    <View style={styles.resultsContainer}>
      <Text style={styles.resultsTitle}>Session Complete</Text>
      <View style={styles.resultsBox}>
        <View style={styles.resultItem}>
          <Text style={styles.resultValue}>{results.laps}</Text>
          <Text style={styles.resultLabel}>Breathing Cycles</Text>
        </View>
        <View style={styles.resultItem}>
          <Text style={styles.resultValue}>{formatTime(results.time)}</Text>
          <Text style={styles.resultLabel}>Total Time</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.doneButton} onPress={onReset}>
        <Text style={styles.doneButtonText}>Done</Text>
      </TouchableOpacity>
    </View>
  );
};


const styles = StyleSheet.create({
  scrollView: { flex: 1, backgroundColor: COLORS.background },
  scrollContentContainer: { padding: 20, paddingBottom: 40 },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 20,
  },
  sensorToggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 5,
  },
  sensorToggleLabel: { fontSize: 18, color: COLORS.text, fontWeight: '600' },
  sensorToggleDescription: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  modeButton: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardTextContainer: { flex: 1, marginRight: 10 },
  modeTitle: { fontSize: 18, fontWeight: '600', color: COLORS.primary },
  modeDescription: { fontSize: 14, color: COLORS.textLight, marginTop: 5 },
  timingsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderTopWidth: 1,
    borderTopColor: COLORS.grey,
    paddingTop: 15,
  },
  timingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
    marginBottom: 5,
  },
  timingText: {
    marginLeft: 5,
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  exerciseContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: 60,
  },
  exerciseHeader: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exerciseTitle: { fontSize: 20, fontWeight: '600', color: COLORS.text },
  exerciseTimer: { fontSize: 20, fontWeight: '600', color: COLORS.primary },
  exerciseContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  circle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(76, 175, 80, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionText: {
    color: COLORS.white,
    fontSize: 32,
    fontWeight: '300',
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  finishButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 30,
    position: 'absolute',
    bottom: 50,
    alignSelf: 'center',
  },
  finishButtonText: { color: COLORS.white, fontSize: 18, fontWeight: 'bold' },
  resultsContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  resultsTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 40,
  },
  resultsBox: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 50,
  },
  resultItem: { alignItems: 'center' },
  resultValue: { fontSize: 42, fontWeight: '300', color: COLORS.primary },
  resultLabel: { fontSize: 16, color: COLORS.textLight, marginTop: 5 },
  doneButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    paddingHorizontal: 80,
    borderRadius: 30,
  },
  doneButtonText: { color: COLORS.white, fontSize: 18, fontWeight: 'bold' },
});

export default BreatheScreen;
