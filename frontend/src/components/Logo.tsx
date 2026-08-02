import React from "react";

export default function Logo({ className = "w-8 h-8", color = "currentColor" }: { className?: string, color?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 100 100" 
      className={className} 
      fill="none"
      stroke={color}
    >
      <defs>
        <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity="1" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Tilted Saturn/Zodiac Ring */}
      <g transform="rotate(-25 50 50)">
        {/* Outer Ring */}
        <ellipse cx="50" cy="50" rx="46" ry="14" strokeWidth="1.5" strokeOpacity="0.8" />
        
        {/* Inner Orbital Dashed Path */}
        <ellipse cx="50" cy="50" rx="40" ry="10" strokeWidth="0.75" strokeOpacity="0.4" strokeDasharray="3 5" />
        
        {/* Constellation Nodes (Stars on the ring) */}
        <circle cx="4" cy="50" r="2" fill={color} stroke="none" />
        <circle cx="96" cy="50" r="2" fill={color} stroke="none" />
        <circle cx="20" cy="40.5" r="1.5" fill={color} stroke="none" />
        <circle cx="80" cy="59.5" r="1.5" fill={color} stroke="none" />
        <circle cx="35" cy="63" r="1" fill={color} stroke="none" />
        <circle cx="65" cy="37" r="1" fill={color} stroke="none" />
      </g>
      
      {/* Background Glow */}
      <circle cx="50" cy="50" r="25" fill="url(#starGlow)" stroke="none" />
      
      {/* Central 4-Pointed Star */}
      <path 
        d="M50 15 C50 40 40 50 15 50 C40 50 50 60 50 85 C50 60 60 50 85 50 C60 50 50 40 50 15 Z" 
        fill={color} 
        stroke="none"
      />
      
      {/* Inner Star Highlight (adds 3D metallic feel) */}
      <path 
        d="M50 25 C50 43 43 50 25 50 C43 50 50 57 50 75 C50 57 57 50 75 50 C57 50 50 43 50 25 Z" 
        fill="#FFFFFF" 
        fillOpacity="0.4"
        stroke="none"
      />
    </svg>
  );
}
