import React from 'react';

const LoadingScreen = () => {
  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes loading-bar {
          0% { width: 0%; }
          50% { width: 65%; }
          85% { width: 90%; }
          100% { width: 100%; }
        }
      `}} />
      {/* Glowing Top Browser Progress Bar */}
      <div 
        className="fixed top-0 left-0 h-[2px] bg-gradient-to-r from-[#E06F47] to-[#063B3F] z-[9999] w-full" 
        style={{ animation: 'loading-bar 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) forwards' }} 
      />
    </>
  );
};

export default LoadingScreen;
