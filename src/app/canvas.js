"use client";
import { useRef, useEffect, useState } from "react";
let p5;
const scale = [
    "C", 
    "C#", 
    "D", 
    "D#", 
    "E", 
    "F", 
    "F#", 
    "G", 
    "G#", 
    "A", 
    "A#", 
    "B"
];

export default function Canvas({ note }) {
    const canvasRef = useRef(null);
    const [color, setColor] = useState([0, 255, 0]);

    const canvasWidth = 800;
    const canvasHeight = 400;

    const mapNote = (note) => {
        const spacing = canvasWidth / scale.length;
        const notePositions = {
            "C": 0 * spacing,
            "C#": 1 * spacing,
            "D": 2 * spacing,
            "D#": 3 * spacing,
            "E": 4 * spacing,
            "F": 5 * spacing,
            "F#": 6 * spacing,
            "G": 7 * spacing,
            "G#": 8 * spacing,
            "A": 9 * spacing,
            "A#": 10 * spacing,
            "B": 11 * spacing,
        };
        return notePositions[note] || 0;
    };

    useEffect(() => {
        let canvas;

        const loadP5 = async () => {
            p5 = (await import("p5")).default;

            const sketch = (p) => {
                p.setup = () => {
                    p.createCanvas(canvasWidth, canvasHeight);
                    p.clear();
                };

                p.draw = () => {
                    p.clear();
                    let x = 0; // Default x position
                    if (note) {
                        x = mapNote(typeof note === "object" ? note.note : note);
                    }
                    p.fill(color);
                    p.ellipse(x + 75, canvasHeight / 2, 100, 100);
                };
            };

            canvas = new p5(sketch, canvasRef.current);
        };

        loadP5();

        // Cleanup on unmount
        return () => {
            canvas.remove();
        };
    }, [note]); // Include note in dependency array to update when note changes

    return <div ref={canvasRef}></div>;
}