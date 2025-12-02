import React from 'react';

const LogoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9h16.5m-16.5 6.75h16.5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 21V3" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 21V3" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h18v18H3z" />
  </svg>
);

export default LogoIcon;
