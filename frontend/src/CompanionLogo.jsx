import React from 'react';

const CompanionLogo = ({ width = "100%", height, className = "", textColor = "#085AF6", eyeColor = "#085AF6" }) => {
  return (
    <svg 
      viewBox="0 0 590 120" 
      width={width} 
      height={height} 
      className={className}
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <mask id="glint-mask">
          <circle cx="45" cy="60" r="23" fill="white" />
          <circle cx="53" cy="52" r="6" fill="black" />
        </mask>
        <g id="brand-eye">
          <g transform="translate(6.75, 9) scale(0.85)">
            {/* Eyebrow */}
            <path d="M 5 25 C 25 3, 65 3, 85 25" fill="none" stroke={eyeColor} strokeWidth="9.41" strokeLinecap="round" />
            {/* Eye outline */}
            <path 
              d="M 0 60 C 25 15, 65 15, 90 60 C 65 105, 25 105, 0 60 Z" 
              fill="none" 
              stroke={eyeColor} 
              strokeWidth="9.41" 
              strokeLinejoin="round" 
            />
            {/* Iris */}
            <circle cx="45" cy="60" r="23" fill={eyeColor} mask="url(#glint-mask)" />
          </g>
        </g>
      </defs>

      <g transform="translate(10, 5)">
        <text 
          y="85" 
          fill={textColor} 
          fontSize="76" 
          fontWeight="700" 
          fontFamily="'Nunito', 'Quicksand', 'Arial Rounded MT Bold', 'Segoe UI', sans-serif"
          letterSpacing="0.02em"
        >
          <tspan x="2">C</tspan>
        </text>
        
        {/* First Eye (O) */}
        <use href="#brand-eye" x="55" y="0" />

        <text 
          y="85" 
          fill={textColor} 
          fontSize="76" 
          fontWeight="700" 
          fontFamily="'Nunito', 'Quicksand', 'Arial Rounded MT Bold', 'Segoe UI', sans-serif"
          letterSpacing="0.02em"
        >
          <tspan x="150">MPANI</tspan>
        </text>

        {/* Second Eye (O) */}
        <use href="#brand-eye" x="412" y="0" />

        <text 
          y="85" 
          fill={textColor} 
          fontSize="76" 
          fontWeight="700" 
          fontFamily="'Nunito', 'Quicksand', 'Arial Rounded MT Bold', 'Segoe UI', sans-serif"
          letterSpacing="0.02em"
        >
          <tspan x="504">N</tspan>
        </text>
      </g>
    </svg>
  );
};
export default CompanionLogo;
