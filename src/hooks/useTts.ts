import { useEffect, useRef, useState } from 'react';
import Tts from 'react-native-tts';

// ── One-time TTS engine configuration ──
// Called once at module level so settings apply globally across all screens.
Tts.setDefaultLanguage('te-IN');
Tts.setDefaultRate(1.1, true);

/**
 * Status of the TTS engine for a given section:
 *
 *  'idle'    — Nothing spoken yet, or speech finished completely.
 *  'playing' — TTS is actively speaking right now.
 *  'paused'  — User paused mid-speech; position is saved for resume.
 */
export type TtsStatus = 'idle' | 'playing' | 'paused';

/**
 * The character range (in the original full text) of the word
 * currently being spoken. null when TTS is idle or paused.
 */
export interface HighlightRange {
  start: number;
  end: number;
}

/**
 * useTts
 *
 * Shared hook that manages TTS play / pause / resume across any screen.
 *
 * Resume works by tracking the last spoken character index via the
 * `tts-progress` event and slicing the original text from that offset
 * when the user resumes.
 *
 * Usage:
 *   const { status, currentId, highlightRange, play, pause, resume } = useTts();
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

  const resetHighlight = () => setHighlightRange(null);

  useEffect(() => {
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

    const onError = Tts.addEventListener('tts-error', () => {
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
  }, []);

  /**
   * play — Start speaking a new section from the very beginning.
   * Stops whatever is currently playing (even if paused).
   *
   * @param id   — Unique identifier for this section (e.g. 'verse', 'meaning').
   * @param text — The full text to speak.
   */
  const play = (id: string, text: string) => {
    Tts.stop();

    // Reset tracking state for the new section.
    currentTextRef.current = text;
    resumeOffsetRef.current = 0;
    lastCharIndexRef.current = 0;
    resetHighlight();

    setCurrentId(id);
    setStatus('playing'); // optimistic; confirmed by tts-start event
    Tts.speak(text);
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

  return {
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
  };
};

export default useTts;
