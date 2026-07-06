import React from "react";
import { ThemeName } from "../../themes";

interface AmbientBackgroundProps {
  theme: ThemeName;
}

export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({ theme }) => {
  if (theme !== "appletv") return null;

  return (
    <div className="absolute inset-0 -z-10 w-full h-full overflow-hidden bg-[#0c0f1d]">
      {/* Slow moving soft-blur color blobs */}
      <div 
        className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-indigo-700/20 blur-[120px]"
        style={{
          animation: "float-blob-1 25s ease-in-out infinite alternate"
        }}
      />
      <div 
        className="absolute -bottom-40 -right-40 w-[450px] h-[450px] rounded-full bg-violet-800/20 blur-[130px]"
        style={{
          animation: "float-blob-2 30s ease-in-out infinite alternate"
        }}
      />
      <div 
        className="absolute top-1/2 left-1/3 w-80 h-80 rounded-full bg-blue-900/15 blur-[110px]"
        style={{
          animation: "float-blob-3 20s ease-in-out infinite alternate"
        }}
      />
      
      {/* Inline animations styles */}
      <style>{`
        @keyframes float-blob-1 {
          0% { transform: translate(0px, 0px) scale(1); }
          50% { transform: translate(100px, 80px) scale(1.1); }
          100% { transform: translate(-50px, 150px) scale(0.9); }
        }
        @keyframes float-blob-2 {
          0% { transform: translate(0px, 0px) scale(1); }
          50% { transform: translate(-80px, -100px) scale(1.15); }
          100% { transform: translate(120px, 50px) scale(0.95); }
        }
        @keyframes float-blob-3 {
          0% { transform: translate(0px, 0px) scale(0.9); }
          50% { transform: translate(60px, -120px) scale(1.1); }
          100% { transform: translate(-100px, 20px) scale(1); }
        }
      `}</style>
    </div>
  );
};
