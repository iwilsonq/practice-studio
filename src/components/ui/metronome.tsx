import React, { useCallback, useRef, useState, type ChangeEvent } from "react";
import { Play, Pause, Volume2 } from "lucide-react";

export function Metronome() {
  const [bpm, setBpm] = useState(120);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(0);
  const [timeSignature, setTimeSignature] = useState(4);
  const [volume, setVolume] = useState(0.5);

  const audioContextRef = useRef(null);
  const nextNoteTimeRef = useRef(0);
  const lookAhead = 25.0; // How frequently to call scheduling function (in milliseconds)
  const scheduleAheadTime = 0.1; // How far ahead to schedule audio (sec)
  const timerRef = useRef(null);

  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new window.AudioContext();
    }
    if (audioContextRef.current.state === "suspended") {
      audioContextRef.current.resume();
    }
  }, []);

  const playClick = useCallback(
    (time: number, isAccent = false) => {
      if (!audioContextRef.current) return;

      const osc = audioContextRef.current.createOscillator();
      const gainNode = audioContextRef.current.createGain();

      osc.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);

      // Different frequency for accented beats (downbeats)
      osc.frequency.value = isAccent ? 800 : 400;

      gainNode.gain.setValueAtTime(0, time);
      gainNode.gain.linearRampToValueAtTime(volume, time + 0.001);
      gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.1);

      osc.start(time);
      osc.stop(time + 0.1);
    },
    [volume],
  );

  const scheduler = useCallback(() => {
    const secondsPerBeat = 60.0 / bpm;

    while (
      nextNoteTimeRef.current <
      audioContextRef.current.currentTime + scheduleAheadTime
    ) {
      const isAccent = currentBeat % timeSignature === 0;
      playClick(nextNoteTimeRef.current, isAccent);

      setCurrentBeat((prev) => (prev + 1) % timeSignature);
      nextNoteTimeRef.current += secondsPerBeat;
    }

    timerRef.current = setTimeout(scheduler, lookAhead);
  }, [bpm, currentBeat, timeSignature, playClick]);

  const toggleMetronome = useCallback(() => {
    if (isPlaying) {
      clearTimeout(timerRef.current);
      setIsPlaying(false);
      setCurrentBeat(0);
    } else {
      initAudioContext();
      setIsPlaying(true);
      setCurrentBeat(0);
      nextNoteTimeRef.current = audioContextRef.current.currentTime;
      scheduler();
    }
  }, [isPlaying, initAudioContext, scheduler]);

  // Handle BPM changes
  const handleBpmChange = useCallback((newBpm: number) => {
    setBpm(Math.max(40, Math.min(200, newBpm)));
  }, []);

  const BeatIndicator = ({ beat, isActive, isAccent }) => (
    <div
      className={`w-4 h-4 rounded-full mx-1 transition-all duration-100 ${
        isActive
          ? isAccent
            ? "bg-red-500 scale-125"
            : "bg-blue-500 scale-125"
          : "bg-gray-300"
      }`}
    />
  );

  return (
    <div className="metronome">
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
        <div className="text-center mb-6">
          <div className="text-4xl font-bold text-gray-800 mb-2">{bpm}</div>
          <div className="text-gray-600">BPM</div>
        </div>

        {/* BPM Controls */}
        <div className="flex items-center justify-center mb-6">
          <button
            onClick={() => handleBpmChange(bpm - 5)}
            className="px-3 py-2 bg-gray-200 hover:bg-gray-300 rounded-l-md transition-colors"
          >
            -5
          </button>
          <button
            onClick={() => handleBpmChange(bpm - 1)}
            className="px-3 py-2 bg-gray-200 hover:bg-gray-300 transition-colors"
          >
            -1
          </button>
          <input
            type="range"
            min="40"
            max="200"
            value={bpm}
            onChange={(e) => handleBpmChange(parseInt(e.target.value))}
            className="mx-4 flex-1"
          />
          <button
            onClick={() => handleBpmChange(bpm + 1)}
            className="px-3 py-2 bg-gray-200 hover:bg-gray-300 transition-colors"
          >
            +1
          </button>
          <button
            onClick={() => handleBpmChange(bpm + 5)}
            className="px-3 py-2 bg-gray-200 hover:bg-gray-300 rounded-r-md transition-colors"
          >
            +5
          </button>
        </div>

        {/* Time Signature */}
        <div className="flex items-center justify-center mb-6">
          <label className="mr-3 text-gray-700">Time Signature:</label>
          <select
            value={timeSignature}
            onChange={(e) => setTimeSignature(parseInt(e.target.value))}
            className="px-3 py-1 border rounded-md"
          >
            <option value={3}>3/4</option>
            <option value={4}>4/4</option>
            <option value={6}>6/8</option>
          </select>
        </div>

        {/* Beat Indicator */}
        <div className="flex justify-center mb-6">
          {Array.from({ length: timeSignature }, (_, i) => (
            <BeatIndicator
              key={i}
              beat={i}
              isActive={isPlaying && currentBeat === i}
              isAccent={i === 0}
            />
          ))}
        </div>

        {/* Play/Pause Button */}
        <div className="flex justify-center mb-6">
          <button
            onClick={toggleMetronome}
            className={`px-8 py-4 rounded-full text-white font-semibold text-lg transition-all duration-200 flex items-center ${
              isPlaying
                ? "bg-red-500 hover:bg-red-600 shadow-lg transform scale-105"
                : "bg-green-500 hover:bg-green-600 shadow-md"
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="mr-2" size={24} />
                Stop
              </>
            ) : (
              <>
                <Play className="mr-2" size={24} />
                Start
              </>
            )}
          </button>
        </div>

        {/* Volume Control */}
        <div className="flex items-center justify-center">
          <Volume2 className="mr-3 text-gray-600" size={20} />
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="flex-1"
          />
          <span className="ml-3 text-gray-600 w-8">
            {Math.round(volume * 100)}%
          </span>
        </div>

        {/* Quick BPM Presets */}
        <div className="mt-6">
          <div className="text-center text-gray-600 mb-3">Quick Presets</div>
          <div className="flex justify-center space-x-2">
            {[60, 80, 100, 120, 140, 160].map((preset) => (
              <button
                key={preset}
                onClick={() => handleBpmChange(preset)}
                className={`px-3 py-1 rounded text-sm transition-colors ${
                  bpm === preset
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Metronome;
