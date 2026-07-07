import React, { useEffect, useRef } from "react";
import { ThemeName } from "../../themes";

interface AmbientBackgroundProps {
  theme: ThemeName;
}

export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Particle Classes
    class Particle {
      x: number = 0;
      y: number = 0;
      size: number = 0;
      speedX: number = 0;
      speedY: number = 0;
      opacity: number = 0;
      color: string = "";
      rotation: number = 0;
      rotationSpeed: number = 0;
      type: "sakura" | "leaf" | "snow" | "star" | "ember" | "rain" | "matrix" = "star";

      constructor(type: "sakura" | "leaf" | "snow" | "star" | "ember" | "rain" | "matrix") {
        this.type = type;
        this.reset();
        // Stagger y start positions
        this.y = Math.random() * height;
      }

      reset() {
        this.x = Math.random() * width;
        this.y = -20;
        this.size = Math.random() * 8 + 3;
        this.opacity = Math.random() * 0.5 + 0.3;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = Math.random() * 0.02 - 0.01;

        if (this.type === "sakura") {
          this.color = `rgba(255, ${Math.random() * 40 + 180}, ${Math.random() * 40 + 200}, ${this.opacity})`;
          this.speedX = Math.random() * 1.5 - 0.5 + 0.5; // drift right
          this.speedY = Math.random() * 1.2 + 0.8;
          this.size = Math.random() * 6 + 4;
        } else if (this.type === "leaf") {
          // Orange / brown leaves
          const r = Math.floor(Math.random() * 40 + 190);
          const g = Math.floor(Math.random() * 60 + 90);
          this.color = `rgba(${r}, ${g}, 20, ${this.opacity})`;
          this.speedX = Math.random() * 1 - 0.2;
          this.speedY = Math.random() * 1 + 0.7;
          this.size = Math.random() * 10 + 6;
        } else if (this.type === "snow") {
          this.color = `rgba(255, 255, 255, ${this.opacity})`;
          this.speedX = Math.random() * 0.6 - 0.3;
          this.speedY = Math.random() * 0.8 + 0.5;
          this.size = Math.random() * 4 + 1.5;
        } else if (this.type === "star") {
          this.color = `rgba(255, 255, 255, ${this.opacity})`;
          this.x = Math.random() * width;
          this.y = Math.random() * height;
          this.speedX = 0;
          this.speedY = 0; // static twinkling
          this.size = Math.random() * 2 + 0.5;
        } else if (this.type === "ember") {
          this.color = `rgba(255, ${Math.floor(Math.random() * 120 + 80)}, 0, ${this.opacity})`;
          this.x = Math.random() * width;
          this.y = height + 10; // start bottom
          this.speedX = Math.random() * 1 - 0.5;
          this.speedY = -(Math.random() * 1.5 + 1);
          this.size = Math.random() * 5 + 2;
        } else if (this.type === "rain") {
          this.color = `rgba(174, 219, 255, ${Math.random() * 0.3 + 0.1})`;
          this.speedX = -1.5; // wind drift
          this.speedY = Math.random() * 8 + 12;
          this.size = Math.random() * 2 + 1;
        } else if (this.type === "matrix") {
          this.color = "#00ff00";
          this.x = Math.floor(Math.random() * (width / 15)) * 15;
          this.y = Math.random() * -height;
          this.speedX = 0;
          this.speedY = Math.random() * 3 + 2;
          this.size = 14; // font size
        }
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.rotation += this.rotationSpeed;

        if (this.type === "star") {
          // Twinkle opacity
          this.opacity += Math.random() * 0.04 - 0.02;
          if (this.opacity < 0.1) this.opacity = 0.1;
          if (this.opacity > 0.8) this.opacity = 0.8;
          this.color = `rgba(255, 255, 255, ${this.opacity})`;
        }

        // Out of bounds resets
        if (this.type === "ember") {
          if (this.y < -10 || this.x < -10 || this.x > width + 10) {
            this.reset();
          }
        } else if (this.type === "matrix") {
          if (this.y > height + 20) {
            this.reset();
          }
        } else {
          if (this.y > height + 20 || this.x < -20 || this.x > width + 20) {
            this.reset();
          }
        }
      }

      draw(ctx: CanvasRenderingContext2D) {
        ctx.save();
        if (this.type === "sakura") {
          ctx.translate(this.x, this.y);
          ctx.rotate(this.rotation);
          ctx.fillStyle = this.color;
          ctx.beginPath();
          // Draw a small cherry blossom petal shape
          ctx.ellipse(0, 0, this.size, this.size / 2, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (this.type === "leaf") {
          ctx.translate(this.x, this.y);
          ctx.rotate(this.rotation);
          ctx.fillStyle = this.color;
          ctx.beginPath();
          // Simple leaf shape
          ctx.moveTo(0, -this.size);
          ctx.quadraticCurveTo(this.size / 2, 0, 0, this.size);
          ctx.quadraticCurveTo(-this.size / 2, 0, 0, -this.size);
          ctx.fill();
        } else if (this.type === "snow") {
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
          ctx.fillStyle = this.color;
          ctx.fill();
        } else if (this.type === "star") {
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
          ctx.fillStyle = this.color;
          ctx.shadowBlur = 5;
          ctx.shadowColor = "#ffffff";
          ctx.fill();
        } else if (this.type === "ember") {
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
          ctx.fillStyle = this.color;
          ctx.shadowBlur = 10;
          ctx.shadowColor = this.color;
          ctx.fill();
        } else if (this.type === "rain") {
          ctx.strokeStyle = this.color;
          ctx.lineWidth = this.size;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(this.x, this.y);
          ctx.lineTo(this.x + this.speedX * 1.5, this.y + this.speedY * 1.5);
          ctx.stroke();
        } else if (this.type === "matrix") {
          ctx.fillStyle = `rgba(0, 255, 0, ${Math.random() * 0.4 + 0.6})`;
          ctx.font = `${this.size}px monospace`;
          // Draw random binary digit
          const char = Math.random() > 0.5 ? "1" : "0";
          ctx.fillText(char, this.x, this.y);
        }
        ctx.restore();
      }
    }

    // Determine particle type for theme
    let particleType: "sakura" | "leaf" | "snow" | "star" | "ember" | "rain" | "matrix" | null = null;
    let particleCount = 0;

    if (theme === "zen" || theme === "spring") {
      particleType = "sakura";
      particleCount = 45;
    } else if (theme === "autumn" || theme === "vintage" || theme === "wood" || theme === "traditional") {
      particleType = "leaf";
      particleCount = 35;
    } else if (theme === "winter" || theme === "lodge") {
      particleType = "snow";
      particleCount = 80;
    } else if (theme === "space" || theme === "galaxy" || theme === "moonlight") {
      particleType = "star";
      particleCount = 100;
    } else if (theme === "fireplace") {
      particleType = "ember";
      particleCount = 50;
    } else if (theme === "rainy") {
      particleType = "rain";
      particleCount = 120;
    } else if (theme === "hacker") {
      particleType = "matrix";
      particleCount = 60;
    }

    const particles: Particle[] = [];
    if (particleType) {
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle(particleType));
      }
    }

    // Animation Loop
    const loop = () => {
      const currentCtx = canvas.getContext("2d");
      if (!currentCtx) return;

      currentCtx.clearRect(0, 0, width, height);

      // Extra backgrounds drawing
      if (theme === "vhs") {
        // Draw VHS TV scanlines & static noises
        currentCtx.fillStyle = "rgba(255, 255, 255, 0.015)";
        for (let i = 0; i < height; i += 4) {
          currentCtx.fillRect(0, i, width, 1.5);
        }
        // Random static flashes
        if (Math.random() > 0.98) {
          currentCtx.fillStyle = "rgba(255, 255, 255, 0.03)";
          currentCtx.fillRect(0, 0, width, height);
        }
      }

      // Draw HUD Circular dashboard
      if (theme === "hud") {
        currentCtx.strokeStyle = "rgba(0, 255, 255, 0.1)";
        currentCtx.lineWidth = 2;
        currentCtx.beginPath();
        currentCtx.arc(width / 2, height / 2, Math.min(width, height) * 0.35, 0, Math.PI * 2);
        currentCtx.stroke();

        currentCtx.strokeStyle = "rgba(0, 170, 255, 0.05)";
        currentCtx.setLineDash([10, 15]);
        currentCtx.beginPath();
        currentCtx.arc(width / 2, height / 2, Math.min(width, height) * 0.38, 0, Math.PI * 2);
        currentCtx.stroke();
        currentCtx.setLineDash([]);
      }

      particles.forEach((p) => {
        p.update();
        p.draw(currentCtx);
      });

      animationId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
    };
  }, [theme]);

  // CSS Mesh backgrounds for ambient gradients
  const getThemeBackgroundStyles = (): string => {
    switch (theme) {
      case "sunrise":
        return "bg-gradient-to-tr from-[#1e0b36] via-[#632c65] to-[#f7863b]";
      case "sunset":
        return "bg-gradient-to-tr from-[#0b031a] via-[#5c134f] to-[#f43f5e]";
      case "aurora":
        return "bg-[#010915] bg-gradient-to-tr from-[#021814] via-[#052c24] to-[#044c33]";
      case "ocean":
        return "bg-gradient-to-b from-[#005c8a] to-[#002b47]";
      case "forest":
        return "bg-gradient-to-b from-[#0b140d] to-[#020503]";
      case "cyberpunk":
        return "bg-gradient-to-br from-[#0c0128] via-[#03001e] to-[#12001a]";
      case "space":
      case "galaxy":
        return "bg-[#020208]";
      case "hacker":
      case "oled":
      case "classic":
        return "bg-black";
      case "vintage":
        return "bg-[#251711] bg-gradient-to-br from-[#1a0f0a] to-[#362218]";
      case "traditional":
        return "bg-[#fcf9ee]";
      default:
        return "bg-[var(--bg-color)]";
    }
  };

  return (
    <div className={`absolute inset-0 -z-20 w-full h-full overflow-hidden transition-all duration-1000 ${getThemeBackgroundStyles()}`}>
      
      {/* Standard Canvas for high-performance particle overlays */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none -z-10 w-full h-full" />

      {/* SVG Wave lines for Ocean Breeze */}
      {theme === "ocean" && (
        <div className="absolute bottom-0 left-0 w-full opacity-20 pointer-events-none -z-10">
          <svg className="w-full h-40 fill-cyan-300/30" viewBox="0 0 1440 74" xmlns="http://www.w3.org/2000/svg">
            <path d="M0,32L120,42.7C240,53,480,75,720,74.7C960,75,1200,53,1320,42.7L1440,32L1440,74L1320,74C1200,74,960,74,720,74C480,74,240,74,120,74L0,74Z"></path>
          </svg>
        </div>
      )}

      {/* Soft moving color blobs for Apple TV theme */}
      {theme === "appletv" && (
        <>
          <div 
            className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-indigo-700/20 blur-[120px]"
            style={{ animation: "float-blob-1 25s ease-in-out infinite alternate" }}
          />
          <div 
            className="absolute -bottom-40 -right-40 w-[450px] h-[450px] rounded-full bg-violet-800/20 blur-[130px]"
            style={{ animation: "float-blob-2 30s ease-in-out infinite alternate" }}
          />
          <div 
            className="absolute top-1/2 left-1/3 w-80 h-80 rounded-full bg-blue-900/15 blur-[110px]"
            style={{ animation: "float-blob-3 20s ease-in-out infinite alternate" }}
          />
        </>
      )}

      {/* Inline styles for Apple TV animated blobs */}
      {theme === "appletv" && (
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
      )}
    </div>
  );
};
