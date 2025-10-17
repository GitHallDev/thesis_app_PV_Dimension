import React, { useEffect, useRef } from "react";
interface Planet {
  name: string;
  color: string;
  size: number;
  orbitRadius: number;
  speed: number;
  angle: number;
}

const SolarSystemSpinner: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  
  const planets: Planet[] = [
    { name: 'Mercury', color: '#8C7853', size: 2, orbitRadius: 25, speed: 0.04, angle: 0 },
    { name: 'Venus', color: '#FFC649', size: 3, orbitRadius: 35, speed: 0.03, angle: 0 },
    { name: 'Earth', color: '#4A90E2', size: 3, orbitRadius: 45, speed: 0.02, angle: 0 },
    { name: 'Mars', color: '#E27B58', size: 2.5, orbitRadius: 55, speed: 0.018, angle: 0 },
    { name: 'Jupiter', color: '#C88B3A', size: 6, orbitRadius: 70, speed: 0.01, angle: 0 },
    { name: 'Saturn', color: '#FAD5A5', size: 5, orbitRadius: 85, speed: 0.008, angle: 0 },
    { name: 'Uranus', color: '#4FD0E7', size: 4, orbitRadius: 97, speed: 0.006, angle: 0 },
    { name: 'Neptune', color: '#4166F5', size: 4, orbitRadius: 107, speed: 0.005, angle: 0 },
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    const drawSun = () => {
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 10);
      gradient.addColorStop(0, '#FDB813');
      gradient.addColorStop(0.5, '#FFAA00');
      gradient.addColorStop(1, '#FF6B00');
      
      ctx.beginPath();
      ctx.arc(centerX, centerY, 10, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
      
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#FDB813';
      ctx.fill();
      ctx.shadowBlur = 0;
    };

    const drawOrbit = (radius: number) => {
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const drawPlanet = (planet: Planet) => {
      const x = centerX + Math.cos(planet.angle) * planet.orbitRadius;
      const y = centerY + Math.sin(planet.angle) * planet.orbitRadius;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, planet.size);
      gradient.addColorStop(0, planet.color);
      gradient.addColorStop(1, adjustBrightness(planet.color, -40));

      ctx.beginPath();
      ctx.arc(x, y, planet.size, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      ctx.shadowBlur = 10;
      ctx.shadowColor = planet.color;
      ctx.fill();
      ctx.shadowBlur = 0;
    };

    const adjustBrightness = (color: string, amount: number): string => {
      const hex = color.replace('#', '');
      const r = Math.max(0, Math.min(255, parseInt(hex.substring(0, 2), 16) + amount));
      const g = Math.max(0, Math.min(255, parseInt(hex.substring(2, 4), 16) + amount));
      const b = Math.max(0, Math.min(255, parseInt(hex.substring(4, 6), 16) + amount));
      return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      planets.forEach(planet => {
        drawOrbit(planet.orbitRadius);
      });

      drawSun();

      planets.forEach(planet => {
        planet.angle += planet.speed;
        drawPlanet(planet);
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <div className="flex flex-col items-center gap-6">
        <canvas
          ref={canvasRef}
          width={250}
          height={250}
          className="rounded-lg"
        />
        <div className="text-center">
          <p className="text-lg font-medium text-foreground">Chargement...</p>
          <p className="text-sm text-muted-foreground mt-1">Veuillez patienter</p>
        </div>
      </div>
    </div>
  );
};

export default SolarSystemSpinner;