import { useState, useRef, useCallback } from 'react';

export function useDictationEngine({ onDictationResult }) {
  const [isDictating, setIsDictating] = useState(false);
  const recognitionRef = useRef(null);

  const stopDictation = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    setIsDictating(false);
  }, []);

  const startDictation = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech Recognition API is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    if (!recognitionRef.current) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false; // Stop automatically after single phrase
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsDictating(true);
      };

      recognition.onresult = (event) => {
        let transcriptText = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcriptText += event.results[i][0].transcript;
        }

        const trimmed = transcriptText.trim();
        if (trimmed && onDictationResult) {
          onDictationResult(trimmed);
        }
      };

      recognition.onerror = (err) => {
        console.warn('Dictation speech error:', err);
        setIsDictating(false);
      };

      recognition.onend = () => {
        setIsDictating(false);
      };

      recognitionRef.current = recognition;
    }

    try {
      recognitionRef.current.start();
      setIsDictating(true);
    } catch (e) {
      try { recognitionRef.current.stop(); } catch (e2) {}
      setTimeout(() => {
        try {
          recognitionRef.current.start();
          setIsDictating(true);
        } catch (e3) {}
      }, 100);
    }
  }, [onDictationResult]);

  const toggleDictation = useCallback(() => {
    if (isDictating) {
      stopDictation();
    } else {
      startDictation();
    }
  }, [isDictating, startDictation, stopDictation]);

  return {
    isDictating,
    startDictation,
    stopDictation,
    toggleDictation,
  };
}
