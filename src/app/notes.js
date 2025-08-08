"use client";
import { useState, useEffect } from "react";
import Canvas from "./canvas";
import pitchDetection from "../../utils/pitchDetection";

const scale = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

let audioContext = null;
let stream = null;
let pitch = null;

export default function Notes() {
  const [detectedNote, setDetectedNote] = useState("C");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const setup = async () => {
      try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: false,
        });
        setReady(true);
        console.log("Microphone access granted. Ready to start.");
      } catch (error) {
        console.error("Error setting up audio:", error);
        if (error.name === "NotAllowedError" || error.name === "NotFoundError") {
          console.error("Microphone access denied or not found.");
        }
      }
    };

    setup();
  }, []);

  useEffect(() => {
    if (note) {
      if(note.note === "C" || note.note === "G" || note.note ==="E" ){
        setColor([204,66,239]);
      }
      else if(note.note === "C#" || note.note === "G#" || note.note ==="E#"){
        setColor([0,255,255]);
      }
      else if(note.note === "D" || note.note === "A" || note.note ==="B"){
        setColor([255,255,0]);
      }
      else if(note.note === "D#" || note.note === "A#" || note.note ==="B#"){
        setColor([255,0,255]);
      }
      else{
        setColor([255,0,0]);
      }
    }
  }, [note]);

  const modelLoaded = () => {
    console.log("Pitch model loaded.");
    getPitch();
  };

  const startPitch = () => {
    if (!pitch && audioContext && stream) {
      startAudioContext();
      pitch = pitchDetection("./model/", audioContext, stream, modelLoaded);

      console.log("Starting pitch detection...");
      if (!pitch || !pitch.getPitch) {
        console.error("Pitch object not initialized properly:", pitch);
      }
    } else if (!audioContext || !stream) {
      console.error("AudioContext or stream not available.");
    } else {
      console.warn("Pitch detection already started.");
    }
  };

  const getPitch = () => {
    if (!pitch || !pitch.getPitch) {
      console.warn("Pitch object not ready.");
      return;
    }

    pitch.getPitch((err, frequency) => {
      console.log("Detected frequency:", frequency);

      if (err) {
        console.error("Pitch detection error:", err);
        return;
      }

      if (frequency && !isNaN(frequency)) {
        const midNum = freqToMidi(frequency);
        const note = scale[midNum % 12];
        console.log("Detected Note:", note);
        setDetectedNote(note);
      } else {
        console.log("No valid frequency detected.");
      }

      setTimeout(getPitch, 100); // Recursively call getPitch every 100ms
    });
  };

  return (
    <div>
      <p>Detected Note: {detectedNote}</p>
      <Canvas note={detectedNote} />
      <button onClick={startPitch} disabled={!ready}>
        {ready ? "Start Listening" : "Loading Microphone..."}
      </button>
    </div>
  );
}

// Converts frequency to MIDI note number
function freqToMidi(frequency) {
  return Math.round(12 * (Math.log(frequency / 440) / Math.log(2)) + 69);
}

// Resume AudioContext if suspended
function startAudioContext() {
  if (audioContext && audioContext.state !== "running") {
    audioContext.resume().catch((err) =>
      console.error("Error resuming AudioContext:", err)
    );
  }
}