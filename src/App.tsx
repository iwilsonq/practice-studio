import { Card, CardContent } from "@/components/ui/card";
import Metronome from "./components/ui/metronome";
import { PracticeTimer } from "./components/ui/practice-timer";
import { useState } from "react";

import "./index.css";

export function App() {
  return (
    <div className="container mx-auto p-8 text-center relative z-10">
      <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">
        Practice Studio
      </h1>
      <div className="grid grid-cols-2 gap-4 items-start">
        <PracticeTimer />
        <Metronome />
      </div>
    </div>
  );
}

export default App;
