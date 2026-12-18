"use client";
import React from "react";
import {
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiMongodb,
  SiPython,
  SiJavascript,
  SiTailwindcss,
  SiExpress,
} from "react-icons/si";

/* Major skills orbiting the portrait. Brand colours kept muted/warm
   so they sit inside the ivory + oxblood editorial palette. */
const SKILLS = [
  { name: "React", Icon: SiReact, color: "#4FA8C9" },
  { name: "Next.js", Icon: SiNextdotjs, color: "#16140F" },
  { name: "Node.js", Icon: SiNodedotjs, color: "#4E7A3A" },
  { name: "MongoDB", Icon: SiMongodb, color: "#3F7A44" },
  { name: "Python", Icon: SiPython, color: "#8C6A1D" },
  { name: "JavaScript", Icon: SiJavascript, color: "#A8861B" },
  { name: "Tailwind CSS", Icon: SiTailwindcss, color: "#3E7E8C" },
  { name: "Express", Icon: SiExpress, color: "#4F131B" },
];

export default function OrbitSkills() {
  return (
    <div
      className="orbit-wrap"
      role="img"
      aria-label="Muhammad Arham surrounded by his major skills: React, Next.js, Node.js, MongoDB, Python, JavaScript, Tailwind CSS and Express"
    >
      {/* dashed orbit rings */}
      <div className="orbit-ring orbit-ring-outer" aria-hidden="true" />
      <div className="orbit-ring orbit-ring-inner" aria-hidden="true" />

      {/* centre portrait on an ivory disc */}
      <div className="orbit-centre">
        <img
          src="/about-portrait.png"
          alt="Muhammad Arham"
          className="orbit-portrait"
          draggable="false"
        />
      </div>

      {/* rotating ring of skill badges (counter-rotated to stay upright) */}
      <div className="orbit-rotor" aria-hidden="true">
        {SKILLS.map(({ name, Icon, color }, i) => {
          const angle = (360 / SKILLS.length) * i;
          return (
            <span
              key={name}
              className="orbit-slot"
              style={{ transform: `rotate(${angle}deg) translateY(calc(var(--orbit-radius) * -1))` }}
            >
              <span
                className="orbit-badge"
                title={name}
                style={{ "--badge-angle": `${angle}deg`, color }}
              >
                <Icon aria-hidden="true" />
                <span className="orbit-badge-label">{name}</span>
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
