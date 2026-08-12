import { useState, useEffect, useRef, useCallback } from 'react';

// Voice Engine State Machine: 'idle' | 'listening' | 'processing' | 'speaking' | 'error'
export function useVoiceEngine({ onFinalSpeech }) {
  const [voiceState, setVoiceState] = useState('idle'); // idle | listening | processing | speaking | error
  const [isVoiceToVoiceActive, setIsVoiceToVoiceActive] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const voicesRef = useRef([]);
  const mediaStreamRef = useRef(null);
  const latestTranscriptRef = useRef('');
  const lastEmittedSpeechRef = useRef('');
  const lastAISpokenTextRef = useRef('');
  const isProcessingSpeechRef = useRef(false);

  const onFinalSpeechRef = useRef(onFinalSpeech);
  const isVoiceToVoiceActiveRef = useRef(isVoiceToVoiceActive);
  const voiceStateRef = useRef(voiceState);

  // Keep refs in sync to avoid stale closures
  useEffect(() => {
    onFinalSpeechRef.current = onFinalSpeech;
  }, [onFinalSpeech]);

  useEffect(() => {
    isVoiceToVoiceActiveRef.current = isVoiceToVoiceActive;
  }, [isVoiceToVoiceActive]);

  useEffect(() => {
    voiceStateRef.current = voiceState;
  }, [voiceState]);

  const isRecognitionStartedRef = useRef(false);

  // Request Hardware Echo Cancellation & Noise Suppression via getUserMedia
  const initMicrophoneStream = useCallback(async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && !mediaStreamRef.current) {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          }
        });
        mediaStreamRef.current = stream;
      }
    } catch (err) {
      console.warn('Hardware AEC note (non-fatal):', err);
    }
  }, []);

  // Pre-load Web Speech Synthesis voices
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;

    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };

    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  const stopListening = useCallback(() => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) { }
    }
    isRecognitionStartedRef.current = false;
    if (voiceStateRef.current === 'listening') {
      setVoiceState('idle');
    }
  }, []);

  const startListening = useCallback(async () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setErrorMessage('Speech Recognition is not supported in this browser. Please use Chrome or Edge.');
      setVoiceState('error');
      return;
    }

    // Strictly DO NOT listen while AI is speaking or processing (prevents self-listening echo loop)
    if (voiceStateRef.current === 'speaking' || voiceStateRef.current === 'processing') {
      return;
    }

    initMicrophoneStream().catch(() => { });

    if (!recognitionRef.current) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        isRecognitionStartedRef.current = true;
        if (voiceStateRef.current !== 'speaking' && voiceStateRef.current !== 'processing') {
          setVoiceState('listening');
        }
        setErrorMessage('');
      };

      recognition.onresult = (event) => {
        // Ignore mic input if AI is speaking or processing
        if (voiceStateRef.current === 'speaking' || voiceStateRef.current === 'processing') {
          latestTranscriptRef.current = '';
          setTranscript('');
          return;
        }

        let currentUtterance = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          currentUtterance += event.results[i][0].transcript;
        }

        const trimmedText = currentUtterance.trim();
        if (!trimmedText) return;

        // Acoustic Echo Guard: Ignore transcript if it matches AI's own spoken text
        const isEchoOfAI = lastAISpokenTextRef.current &&
          (lastAISpokenTextRef.current.toLowerCase().includes(trimmedText.toLowerCase()) ||
            trimmedText.toLowerCase().includes(lastAISpokenTextRef.current.toLowerCase().slice(0, 15)));

        if (isEchoOfAI) return;

        latestTranscriptRef.current = trimmedText;
        setTranscript(trimmedText);

        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

        // Process final speech in V2V mode with single-emission lock
        if (isVoiceToVoiceActiveRef.current && !isProcessingSpeechRef.current) {
          silenceTimerRef.current = setTimeout(() => {
            const finalPrompt = latestTranscriptRef.current.trim();
            if (
              finalPrompt &&
              finalPrompt !== lastEmittedSpeechRef.current &&
              !isProcessingSpeechRef.current
            ) {
              isProcessingSpeechRef.current = true;
              lastEmittedSpeechRef.current = finalPrompt;

              latestTranscriptRef.current = '';
              setTranscript('');

              stopListening();
              setVoiceState('processing');

              if (onFinalSpeechRef.current) {
                onFinalSpeechRef.current(finalPrompt);
              }

              setTimeout(() => {
                isProcessingSpeechRef.current = false;
              }, 1200);
            }
          }, 750); // 750ms VAD silence threshold
        }
      };

      recognition.onerror = (err) => {
        isRecognitionStartedRef.current = false;
        console.warn('SpeechRecognition error event:', err.error);
        if (err.error === 'not-allowed') {
          setErrorMessage('Microphone access required. Click the mic icon in your address bar to allow permissions.');
          setVoiceState('error');
        } else if (err.error !== 'no-speech' && err.error !== 'aborted') {
          if (isVoiceToVoiceActiveRef.current && voiceStateRef.current !== 'speaking' && voiceStateRef.current !== 'processing') {
            setTimeout(() => {
              if (isVoiceToVoiceActiveRef.current && !isRecognitionStartedRef.current && voiceStateRef.current !== 'speaking') {
                try { recognition.start(); } catch (e) { }
              }
            }, 300);
          }
        }
      };

      recognition.onend = () => {
        isRecognitionStartedRef.current = false;
        // Continuous auto-restart loop for Back-and-Forth voice conversation
        if (
          isVoiceToVoiceActiveRef.current &&
          voiceStateRef.current !== 'speaking' &&
          voiceStateRef.current !== 'processing'
        ) {
          setTimeout(() => {
            if (isVoiceToVoiceActiveRef.current && voiceStateRef.current !== 'speaking' && voiceStateRef.current !== 'processing' && !isRecognitionStartedRef.current) {
              try { recognition.start(); } catch (e) { }
            }
          }, 250);
        } else if (voiceStateRef.current === 'listening') {
          setVoiceState('idle');
        }
      };

      recognitionRef.current = recognition;
    }

    if (!isRecognitionStartedRef.current && voiceStateRef.current !== 'speaking' && voiceStateRef.current !== 'processing') {
      try {
        latestTranscriptRef.current = '';
        setTranscript('');
        setErrorMessage('');
        recognitionRef.current.start();
        setVoiceState('listening');
      } catch (e) {
        if (voiceStateRef.current !== 'speaking' && voiceStateRef.current !== 'processing') {
          setVoiceState('listening');
        }
      }
    }
  }, [stopListening, initMicrophoneStream]);

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setVoiceState('idle');
      lastAISpokenTextRef.current = '';

      // Immediately restart listening for user input
      if (isVoiceToVoiceActiveRef.current) {
        setTimeout(() => {
          if (isVoiceToVoiceActiveRef.current && voiceStateRef.current !== 'processing') {
            startListening();
          }
        }, 200);
      }
    }
  }, [startListening]);

  const toggleListening = useCallback(() => {
    if (voiceState === 'listening') {
      stopListening();
    } else {
      startListening();
    }
  }, [voiceState, startListening, stopListening]);

  // Auto-start listening when Voice-to-Voice mode is enabled
  useEffect(() => {
    if (isVoiceToVoiceActive && voiceState === 'idle') {
      startListening();
    } else if (!isVoiceToVoiceActive && (voiceState === 'listening' || voiceState === 'speaking')) {
      stopSpeaking();
      stopListening();
    }
  }, [isVoiceToVoiceActive, voiceState, startListening, stopListening, stopSpeaking]);

  // Speech Synthesis Output Engine
  const speakText = useCallback((text) => {
    if (!('speechSynthesis' in window) || !text) return;

    const cleanText = text
      .replace(/```[\s\S]*?```/g, 'Code block omitted.')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/[#*_-]/g, '')
      .trim();

    if (!cleanText) return;

    // Explicitly MUTE mic while AI speaks (prevents mic from listening to speaker output)
    stopListening();
    setVoiceState('speaking');
    lastAISpokenTextRef.current = cleanText;

    window.speechSynthesis.cancel();
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.volume = 1.0;
    utterance.pitch = 1.0;

    let availableVoices = voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices();
    const naturalVoice = availableVoices.find(v => (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Daniel') || v.name.includes('English')) && v.lang.startsWith('en')) || availableVoices[0];
    if (naturalVoice) utterance.voice = naturalVoice;

    utterance.onstart = () => {
      setVoiceState('speaking');
    };

    // 🔄 CONTINUOUS AUTO-RESUMPTION LOOP:
    // When AI finishes speaking, wait 350ms for room echo to fade, then automatically start listening for user's next turn!
    utterance.onend = () => {
      setVoiceState('idle');
      lastEmittedSpeechRef.current = '';
      isProcessingSpeechRef.current = false;

      if (isVoiceToVoiceActiveRef.current) {
        setTimeout(() => {
          if (isVoiceToVoiceActiveRef.current && voiceStateRef.current !== 'processing') {
            startListening();
          }
        }, 350); // 350ms acoustic room decay safety buffer
      }
    };

    utterance.onerror = (e) => {
      console.warn('SpeechSynthesis error:', e);
      setVoiceState('idle');
      isProcessingSpeechRef.current = false;
      if (isVoiceToVoiceActiveRef.current) {
        setTimeout(() => {
          if (isVoiceToVoiceActiveRef.current && voiceStateRef.current !== 'processing') {
            startListening();
          }
        }, 350);
      }
    };

    window.speechSynthesis.speak(utterance);
  }, [startListening, stopListening]);

  return {
    voiceState,
    setVoiceState,
    isListening: voiceState === 'listening',
    isSpeakingAI: voiceState === 'speaking',
    isProcessing: voiceState === 'processing',
    transcript,
    setTranscript,
    errorMessage,
    isVoiceToVoiceActive,
    setIsVoiceToVoiceActive,
    startListening,
    stopListening,
    toggleListening,
    speakText,
    stopSpeaking,
  };
}
