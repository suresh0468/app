import { useEffect, useRef, useState, useCallback } from 'react';
import Tts from 'react-native-tts';
import { Platform, Alert } from 'react-native';

// ── Constants ──
const TTS_LANGUAGE = 'te-IN';
const DEFAULT_RATE = 0.5;
export const MIN_RATE = 0.01;
export const MAX_RATE = 0.99;
const RATE_STEP = 0.05;

/** Preset speed options for the UI speed controller. */
export const SPEED_PRESETS = [
  { label: 'Slower', value: 0.3 },
  { label: 'Normal', value: 0.5 },
  { label: 'Faster', value: 0.8 },
] as const;

/**
 * Status of the TTS engine for a given section:
 *
 *  'idle'    — Nothing spoken yet, or speech finished completely.
 *  'playing' — TTS is actively speaking right now.
 *  'paused'  — User paused mid-speech; position is saved for resume.
 */
export type TtsStatus = 'idle' | 'playing' | 'paused';

/**
 * Readiness state of the TTS engine itself (separate from speech status):
 *
 *  'initializing'  — Engine check / language download in progress.
 *  'ready'         — Engine is initialized and language is available.
 *  'error'         — Engine init failed (no engine, missing data, etc.).
 */
export type TtsEngineState = 'initializing' | 'ready' | 'error';

/**
 * The character range (in the original full text) of the word
 * currently being spoken. null when TTS is idle or paused.
 */
export interface HighlightRange {
  start: number;
  end: number;
}

/**
 * initializeTtsEngine
 *
 * Runs the full TTS readiness check recommended by react-native-tts:
 *
 * 1. getInitStatus()  — Verifies a TTS engine exists on the device.
 *    • Resolves immediately on iOS/Windows.
 *    • On Android, rejects with { code: 'no_engine' } if none is installed.
 *      → We call requestInstallEngine() to open the Play Store prompt.
 *
 * 2. setDefaultLanguage(TTS_LANGUAGE) — Configures the target language.
 *    • On Android, rejects with { code: 'lang_missing_data' } or
 *      { code: 'lang_not_supported' } if the voice data isn't downloaded.
 *      → We call requestInstallData() to open the system language-download
 *        Activity so the user can install the required voice pack.
 *
 * 3. setDefaultRate(TTS_RATE) — Configures speaking speed.
 *
 * Returns { success: true } when everything is configured, or
 * { success: false, reason: string } when an unrecoverable error occurs.
 */
const initializeTtsEngine = async (
  rate: number,
): Promise<{
  success: boolean;
  reason?: string;
}> => {
  // ── Step 1: Check that a TTS engine exists ──
  try {
    await Tts.getInitStatus();
  } catch (err: any) {
    if (err?.code === 'no_engine') {
      // No TTS engine on device — prompt user to install one.
      try {
        await Tts.requestInstallEngine();
        // The user may have installed an engine. Re-check.
        // Note: on many devices the app needs a restart after engine install,
        // so this second check may still fail — that's expected.
        await Tts.getInitStatus();
      } catch {
        return {
          success: false,
          reason:
            'No text-to-speech engine found. Please install Google Text-to-Speech from the Play Store and restart the app.'};
      }
    } else {
      return {
        success: false,
        reason: `TTS engine initialization failed: ${err?.message ?? 'Unknown error'}`};
    }
  }

  // ── Step 2: Set the target language ──
  try {
    await Tts.setDefaultLanguage(TTS_LANGUAGE);
  } catch (err: any) {
    const code = err?.code;

    if (code === 'lang_missing_data' || code === 'lang_not_supported') {
      // Language voice data needs to be downloaded.
      // Show an explanatory alert, then open the system download activity.
      if (Platform.OS === 'android') {
        Alert.alert(
          'Language Download Required',
          `The Telugu (${TTS_LANGUAGE}) voice data is not installed on this device. ` +
            'You will be redirected to download the required language pack.',
          [
            {
              text: 'Download',
              onPress: () => {
                Tts.requestInstallData();
              }},
            { text: 'Cancel', style: 'cancel' },
          ],
        );
      }
      return {
        success: false,
        reason: `Telugu voice data is not available. Please download the "${TTS_LANGUAGE}" language pack in your device's TTS settings.`};
    }

    // Other unexpected errors — still allow the engine to work; it may
    // fall back to the device default language.
    console.warn(
      `[useTts] setDefaultLanguage("${TTS_LANGUAGE}") failed:`,
      err,
    );
  }

  // ── Step 3: Set the speaking rate ──
  try {
    await Tts.setDefaultRate(rate, false);
  } catch (err: any) {
    // Non-critical — log and continue.
    console.warn('[useTts] setDefaultRate failed:', err);
  }

  return { success: true };
};

/**
 * useTts
 *
 * Shared hook that manages TTS play / pause / resume across any screen.
 *
 * Resume works by tracking the last spoken character index via the
 * `tts-progress` event and slicing the original text from that offset
 * when the user resumes.
 *
 * The hook also performs a one-time engine readiness check and exposes
 * `engineState` so the UI can show a loading indicator while the engine
 * initializes, or an error state if it fails.
 *
 * Usage:
 *   const { engineState, engineError, status, currentId, highlightRange,
 *           play, pause, resume, retryInit } = useTts();
 *
 *   // Start speaking a section from the beginning:
 *   play('verse', fullText);
 *
 *   // Pause mid-speech:
 *   pause();
 *
 *   // Resume from where it stopped:
 *   resume();
 */
const useTts = () => {
  const [status, setStatus] = useState<TtsStatus>('idle');
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [highlightRange, setHighlightRange] = useState<HighlightRange | null>(
    null,
  );
  const [rate, setRateState] = useState(DEFAULT_RATE);

  // ── Engine readiness state ──
  const [engineState, setEngineState] = useState<TtsEngineState>('initializing');
  const [engineError, setEngineError] = useState<string | null>(null);

  // ── Refs (never cause re-renders, always up-to-date in callbacks) ──

  // The full original text of the currently active section.
  const currentTextRef = useRef<string>('');

  // The character offset (in the original text) from which the
  // current Tts.speak() call was started.
  // - First play:  resumeOffset = 0
  // - After pause: resumeOffset = lastCharIndex (where we paused)
  const resumeOffsetRef = useRef<number>(0);

  // The absolute position (in the original text) of the last progress event.
  // Updated on every tts-progress tick. Used to know where to resume from.
  const lastCharIndexRef = useRef<number>(0);

  // Mirror of status in a ref so listeners can read it without stale closure.
  const statusRef = useRef<TtsStatus>('idle');
  statusRef.current = status;

  // Mirror of currentId in a ref for the same reason.
  const currentIdRef = useRef<string | null>(null);
  currentIdRef.current = currentId;

  // Mirror of engineState in a ref for guards in play().
  const engineStateRef = useRef<TtsEngineState>('initializing');
  engineStateRef.current = engineState;

  // Mirror of rate in a ref so callbacks always see latest value.
  const rateRef = useRef(DEFAULT_RATE);
  rateRef.current = rate;

  const resetHighlight = () => setHighlightRange(null);

  // ── Engine initialization ──
  const runInit = useCallback(async () => {
    setEngineState('initializing');
    setEngineError(null);

    const result = await initializeTtsEngine(rateRef.current);

    if (result.success) {
      setEngineState('ready');
    } else {
      setEngineState('error');
      setEngineError(result.reason ?? 'TTS initialization failed.');
    }
  }, []);

  useEffect(() => {
    // Run initialization on mount.
    runInit();

    const onStart = Tts.addEventListener('tts-start', () => {
      setStatus('playing');
    }) as any;

    const onProgress = Tts.addEventListener(
      'tts-progress',
      (event: any) => {
        // event.start / event.end are relative to the text slice currently
        // being spoken (which may be a substring when resuming).
        // Add resumeOffset to get absolute positions in the original full text.
        const absoluteStart = resumeOffsetRef.current + (event.start ?? 0);
        const absoluteEnd = resumeOffsetRef.current + (event.end ?? 0);

        lastCharIndexRef.current = absoluteStart;
        setHighlightRange({ start: absoluteStart, end: absoluteEnd });
      },
    ) as any;

    const onFinish = Tts.addEventListener('tts-finish', () => {
      // Speech completed naturally — fully reset.
      setStatus('idle');
      setCurrentId(null);
      resetHighlight();
      currentTextRef.current = '';
      resumeOffsetRef.current = 0;
      lastCharIndexRef.current = 0;
    }) as any;

    const onCancel = Tts.addEventListener('tts-cancel', () => {
      // tts-cancel fires when Tts.stop() is called programmatically.
      // We deliberately do NOT change state here because pause() and
      // play() manage their own state transitions after calling Tts.stop().
    }) as any;

    const onError = Tts.addEventListener('tts-error', (event: any) => {
      const errorCode = event?.code;

      // If the error is specifically about missing language data,
      // surface it as an engine-level error so the UI can show a prompt.
      if (
        errorCode === 'lang_missing_data' ||
        errorCode === 'not_installed_yet'
      ) {
        setEngineState('error');
        setEngineError(
          `Telugu voice data is not available. Please download the "${TTS_LANGUAGE}" language pack in your device's TTS settings.`,
        );
      }

      setStatus('idle');
      setCurrentId(null);
      resetHighlight();
      currentTextRef.current = '';
      resumeOffsetRef.current = 0;
      lastCharIndexRef.current = 0;
    }) as any;

    return () => {
      onStart.remove();
      onProgress.remove();
      onFinish.remove();
      onCancel.remove();
      onError.remove();
      Tts.stop();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * play — Start speaking a new section from the very beginning.
   * Stops whatever is currently playing (even if paused).
   *
   * Guarded: will not speak if the engine is not ready.
   *
   * @param id   — Unique identifier for this section (e.g. 'verse', 'meaning').
   * @param text — The full text to speak.
   */
  const play = (id: string, text: string) => {
    if (engineStateRef.current !== 'ready') {
      if (engineStateRef.current === 'initializing') {
        // Engine is still booting up — silently ignore; the button should
        // already be showing a loading indicator.
        return;
      }
      // Engine failed — alert the user.
      Alert.alert(
        'Text-to-Speech Unavailable',
        'The TTS engine could not be initialized. Please check your device\'s TTS settings and try again.',
        [
          {
            text: 'Retry',
            onPress: () => runInit()},
          { text: 'OK', style: 'cancel' },
        ],
      );
      return;
    }

    Tts.stop();

    // Reset tracking state only if text changed.
    // If text is the same, we might be resuming from a user-seek offset.
    if (currentTextRef.current !== text) {
      currentTextRef.current = text;
      resumeOffsetRef.current = 0;
      lastCharIndexRef.current = 0;
      resetHighlight();
    }

    setCurrentId(id);
    setStatus('playing'); // optimistic; confirmed by tts-start event

    const remainingText = currentTextRef.current.substring(resumeOffsetRef.current);
    if (remainingText.trim()) {
      Tts.speak(remainingText);
    } else {
      setStatus('idle');
      setCurrentId(null);
    }
  };

  /**
   * pause — Stop speaking and save the current position for resume.
   * Only meaningful when status === 'playing'.
   */
  const pause = () => {
    if (statusRef.current !== 'playing') return;

    Tts.stop();
    // tts-cancel fires but we handle state here, not in the listener.
    setStatus('paused');
  };

  /**
   * resume — Continue speaking from the position where pause() was called.
   * Only meaningful when status === 'paused'.
   */
  const resume = () => {
    if (statusRef.current !== 'paused') return;

    const offset = lastCharIndexRef.current;
    const remainingText = currentTextRef.current.substring(offset);

    if (!remainingText.trim()) {
      // Nothing left to speak — treat as finished.
      setStatus('idle');
      setCurrentId(null);
      return;
    }

    // The new speak() call will fire progress events starting from index 0
    // of remainingText. Store the offset so onProgress can compute the
    // absolute position in the original text.
    resumeOffsetRef.current = offset;

    setStatus('playing'); // optimistic; confirmed by tts-start event
    Tts.speak(remainingText);
  };

  /**
   * stop — Fully stop speech and reset to idle.
   * Discards saved position (no resume possible after this).
   */
  const stop = () => {
    Tts.stop();
    setStatus('idle');
    setCurrentId(null);
    resetHighlight();
    currentTextRef.current = '';
    resumeOffsetRef.current = 0;
    lastCharIndexRef.current = 0;
  };

  /**
   * setRate — Change the speech speed.
   *
   * If TTS is currently playing, it seamlessly restarts from the
   * last spoken position at the new speed.
   *
   * @param newRate — Normalized rate between 0.01 and 0.99.
   */
  const setRate = async (newRate: number) => {
    const clamped = Math.round(Math.max(MIN_RATE, Math.min(MAX_RATE, newRate)) * 100) / 100;
    setRateState(clamped);

    try {
      await Tts.setDefaultRate(clamped, false);
    } catch (err: any) {
      console.warn('[useTts] setDefaultRate failed:', err);
    }

    // If currently playing, restart from current position at the new speed.
    if (statusRef.current === 'playing' && currentTextRef.current) {
      const offset = lastCharIndexRef.current;
      const remainingText = currentTextRef.current.substring(offset);

      if (!remainingText.trim()) return;

      Tts.stop();
      resumeOffsetRef.current = offset;
      setStatus('playing');
      Tts.speak(remainingText);
    }
  };

  /**
   * seekTo — Jump to a specific percentage (0 to 100) of the text.
   */
  const seekTo = (percentage: number, fallbackText?: string) => {
    if (!currentTextRef.current && fallbackText) {
      currentTextRef.current = fallbackText;
    }
    
    if (!currentTextRef.current) return;
    
    const boundedPercentage = Math.max(0, Math.min(100, percentage));
    const totalLength = currentTextRef.current.length;
    const newIndex = Math.floor(totalLength * (boundedPercentage / 100));

    Tts.stop();
    resumeOffsetRef.current = newIndex;
    lastCharIndexRef.current = newIndex;

    // Provide immediate visual feedback for the new position
    setHighlightRange({ start: newIndex, end: newIndex });

    if (statusRef.current === 'playing') {
      const remainingText = currentTextRef.current.substring(newIndex);
      if (remainingText.trim()) {
        setStatus('playing');
        Tts.speak(remainingText);
      } else {
        setStatus('idle');
        setCurrentId(null);
      }
    }
  };

  /** Increment rate by one step. */
  const incrementRate = () => setRate(rateRef.current + RATE_STEP);

  /** Decrement rate by one step. */
  const decrementRate = () => setRate(rateRef.current - RATE_STEP);

  return {
    // ── Engine readiness ──
    /** Current engine state: 'initializing' | 'ready' | 'error' */
    engineState,
    /** Human-readable error message when engineState === 'error', null otherwise. */
    engineError,
    /** Re-run engine initialization (e.g. after user installs language data). */
    retryInit: runInit,

    // ── Speech state ──
    /** Current TTS status: 'idle' | 'playing' | 'paused' */
    status,
    /** ID of the section currently playing or paused, null if idle. */
    currentId,
    /**
     * The absolute {start, end} character range of the word currently
     * being spoken in the original text. null when idle or paused.
     */
    highlightRange,
    /** Start speaking a section from the beginning. */
    play,
    /** Pause mid-speech and save position. */
    pause,
    /** Resume from the paused position. */
    resume,
    /** Fully stop and discard position. */
    stop,

    // ── Speed control ──
    /** Current normalized speech rate (0.01–0.99). */
    rate,
    /** Set an exact rate value. Handles mid-speech changes seamlessly. */
    setRate,
    /** Bump rate up by one step (0.05). */
    incrementRate,
    /** Bump rate down by one step (0.05). */
    decrementRate,
    /** Seek to a specific percentage (0 to 100) of the text. */
    seekTo,
  };
};

export default useTts;
