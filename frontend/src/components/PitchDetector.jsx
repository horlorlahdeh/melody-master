import { useEffect, useRef } from "react";
import Pitchfinder from "pitchfinder";

const PitchDetector = ({ onPitchDetected, isActive }) => {
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    if (!isActive) return;

    const initAudio = async () => {
      try {
        // Get microphone stream
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;

        // Create audio context
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
        const audioContext = audioContextRef.current;

        // Create analyser node
        analyserRef.current = audioContext.createAnalyser();
        analyserRef.current.fftSize = 2048;
        const bufferLength = analyserRef.current.fftSize;
        const dataArray = new Float32Array(bufferLength);

        // Connect microphone to analyser
        const source = audioContext.createMediaStreamSource(stream);
        source.connect(analyserRef.current);

        // Initialize pitch detector using YIN algorithm
        const detectPitch = Pitchfinder.YIN({ sampleRate: audioContext.sampleRate });

        // Pitch detection loop
        const detect = () => {
          if (!isActive) return;

          analyserRef.current.getFloatTimeDomainData(dataArray);
          const frequency = detectPitch(dataArray);

          if (frequency && frequency > 0) {
            const note = frequencyToNote(frequency);
            onPitchDetected(note, frequency);
          } else {
            onPitchDetected(null, null);
          }

          animationFrameRef.current = requestAnimationFrame(detect);
        };

        detect();
      } catch (error) {
        console.error("Error initializing audio:", error);
      }
    };

    initAudio();

    // Cleanup
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [isActive, onPitchDetected]);

  // Convert frequency to note name
  const frequencyToNote = (frequency) => {
    const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const A4 = 440;
    const C0 = A4 * Math.pow(2, -4.75);
    
    if (frequency < 20 || frequency > 4000) return null;
    
    const halfSteps = 12 * Math.log2(frequency / C0);
    const octave = Math.floor(halfSteps / 12);
    const noteIndex = Math.round(halfSteps % 12);
    
    return `${noteNames[noteIndex]}${octave}`;
  };

  return null; // This component doesn't render anything
};

export default PitchDetector;