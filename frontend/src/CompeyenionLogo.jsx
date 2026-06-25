import React from 'react';

const CompeyenionLogo = ({ width = "100%", height = "auto", className = "", textColor = "#1E293B", eyeColor = "#0A6354" }) => {
  return (
    <svg 
      viewBox="0 0 500 120" 
      width={width} 
      height={height} 
      className={className}
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Definitions for reusable eye icon components */}
      <defs>
        <g id="brand-eye">
          {/* Minimalist geometric eye shape */}
          <path 
            d="M 6 55 Q 40 5 74 55 Q 40 105 6 55 Z" 
            fill="none" 
            stroke={eyeColor} 
            strokeWidth="6" 
            strokeLinejoin="round" 
          />
          {/* Natural iris/pupil with glint */}
          <circle cx="40" cy="55" r="15" fill={eyeColor} />
          <circle cx="45" cy="49" r="4" fill="#FFFFFF" />
        </g>
      </defs>

      <g transform="translate(10, 5)">
        {/* "C" */}
        <text 
          x="0" 
          y="82" 
          fill={textColor} 
          fontSize="72" 
          fontWeight="700" 
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="-0.02em"
        >
          C
        </text>

        {/* First Eye replaces "O" */}
        <use href="#brand-eye" x="43" y="3" />

        {/* "MPAN" */}
        <text 
          x="122" 
          y="82" 
          fill={textColor} 
          fontSize="72" 
          fontWeight="700" 
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="-0.02em"
        >
          MPAN
        </text>

        {/* "I" */}
        <text 
          x="332" 
          y="82" 
          fill={textColor} 
          fontSize="72" 
          fontWeight="700" 
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="-0.02em"
        >
          I
        </text>

        {/* Second Eye replaces "O" */}
        <use href="#brand-eye" x="354" y="3" />

        {/* "N" */}
        <text 
          x="431" 
          y="82" 
          fill={textColor} 
          fontSize="72" 
          fontWeight="700" 
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="-0.02em"
        >
          N
        </text>
      </g>
    </svg>
  );
};

export default CompeyenionLogo;
