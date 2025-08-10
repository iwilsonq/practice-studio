import React, { useEffect, useRef, useState } from "react";
import { Clock, RotateCcw, Target } from "lucide-react";
import { Button } from "./button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card";

export const PracticeTimer = () => {
  const [isActive, setIsActive] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [targetTime, setTargetTime] = useState(30); // Target in minutes
  const [showTargetInput, setShowTargetInput] = useState(false);
  const startTimeRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isActive) {
      if (!startTimeRef.current) {
        startTimeRef.current = Date.now() - elapsedTime * 1000;
      }

      intervalRef.current = setInterval(() => {
        const now = Date.now();
        const elapsed = Math.floor((now - startTimeRef.current) / 1000);
        setElapsedTime(elapsed);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, elapsedTime]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const startTimer = () => {
    if (!isActive) {
      setIsActive(true);
      startTimeRef.current = Date.now() - elapsedTime * 1000;
      intervalRef.current = setInterval(() => {
        const now = Date.now();
        const elapsed = Math.floor((now - startTimeRef.current) / 1000);
        setElapsedTime(elapsed);
      }, 1000);
    }
  };

  const pauseTimer = () => {
    if (isActive) {
      setIsActive(false);
      startTimeRef.current = Date.now() - elapsedTime * 1000;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  };

  const resetTimer = () => {
    setIsActive(false);
    setElapsedTime(0);
    startTimeRef.current = null;
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const progress = Math.min(elapsedTime / 60 / targetTime, 1);
  const isTargetReached = elapsedTime >= targetTime * 60;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Practice Session</CardTitle>
        <CardDescription>
          Start a timer and measure your progress
        </CardDescription>
        <CardAction>
          <Button variant="link" onClick={resetTimer}>
            <RotateCcw />
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent>
        {/* Timer Display */}
        <div className="text-center mb-4">
          <div
            className={`text-3xl font-mono font-bold ${isTargetReached ? "text-green-600" : "text-gray-800"}`}
          >
            {formatTime(elapsedTime)}
          </div>
        </div>

        <div className="flex gap-2 justify-center mb-4">
          {isActive ? (
            <Button onClick={pauseTimer}>Pause</Button>
          ) : (
            <Button onClick={startTimer}>
              {elapsedTime > 0 ? "Resume" : "Start"}
            </Button>
          )}
        </div>
      </CardContent>

      <CardFooter>
        {/* Target Time Setting */}
        <div className="flex items-center justify-center space-x-2">
          <Target size={16} className="text-gray-600" />
          {showTargetInput ? (
            <div className="flex items-center space-x-2">
              <input
                type="number"
                min="5"
                max="180"
                value={targetTime}
                onChange={(e) =>
                  setTargetTime(
                    Math.max(5, Math.min(180, parseInt(e.target.value) || 5)),
                  )
                }
                className="w-16 px-2 py-1 text-sm border rounded text-center"
                onBlur={() => setShowTargetInput(false)}
                onKeyDown={(e) =>
                  e.key === "Enter" && setShowTargetInput(false)
                }
                autoFocus
              />
              <span className="text-sm text-gray-600">min</span>
            </div>
          ) : (
            <button
              onClick={() => setShowTargetInput(true)}
              className="text-sm text-gray-600 hover:text-gray-800 transition-colors"
            >
              Target: {targetTime} min
            </button>
          )}
        </div>

        {/* Achievement Notification */}
        {isTargetReached && (
          <div className="mt-3 p-2 bg-green-100 border border-green-300 rounded-md text-center">
            <span className="text-green-800 text-sm font-semibold">
              🎉 Target reached! Great practice session!
            </span>
          </div>
        )}
      </CardFooter>
    </Card>
  );
};
