"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import Matter from "matter-js";
import { 
  GAME_CONFIG, 
  MULTIPLIERS, 
  getSlotColor, 
  GHIBLI_COLORS, 
  RESPONSIVE_CONFIG,
  RISK_MULTIPLIERS,
  RiskLevel 
} from "@/lib/constants";

interface GameBoardProps {
  onChipLanded: (slotIndex: number) => void;
  isDropping: boolean;
  onDropStart: () => void;
  canDrop: boolean;
  riskLevel: RiskLevel;
}

export default function GameBoard({
  onChipLanded,
  isDropping,
  onDropStart,
  canDrop,
  riskLevel,
}: GameBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  const chipRef = useRef<Matter.Body | null>(null);
  const pegsRef = useRef<Matter.Body[]>([]);
  const slotsRef = useRef<{ x: number; width: number }[]>([]);
  const onChipLandedRef = useRef(onChipLanded);
  const canDropRef = useRef(canDrop);
  const [isMobile, setIsMobile] = useState(false);
  const trailRef = useRef<{ x: number; y: number; opacity: number }[]>([]);
  
  // Update refs
  useEffect(() => {
    onChipLandedRef.current = onChipLanded;
  }, [onChipLanded]);
  
  useEffect(() => {
    canDropRef.current = canDrop;
  }, [canDrop]);

  // Detect mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Get current multipliers based on risk level
  const currentMultipliers = RISK_MULTIPLIERS[riskLevel];

  // Calculate peg positions
  const calculatePegPositions = useCallback(() => {
    const pegs: { x: number; y: number }[] = [];
    const { ROWS, PEG_SPACING, FIRST_ROW_PEGS, PEG_START_Y, CANVAS_WIDTH } = GAME_CONFIG;

    for (let row = 0; row < ROWS; row++) {
      const pegsInRow = FIRST_ROW_PEGS + row;
      const rowWidth = (pegsInRow - 1) * PEG_SPACING;
      const startX = (CANVAS_WIDTH - rowWidth) / 2;

      for (let col = 0; col < pegsInRow; col++) {
        pegs.push({
          x: startX + col * PEG_SPACING,
          y: PEG_START_Y + row * PEG_SPACING,
        });
      }
    }

    return pegs;
  }, []);

  // Initialize Matter.js engine
  useEffect(() => {
    if (!canvasRef.current) return;

    const { 
      CANVAS_WIDTH, 
      CANVAS_HEIGHT, 
      PEG_RADIUS, 
      WALL_WIDTH, 
      SLOT_HEIGHT, 
      CHIP_RADIUS,
      DROP_ZONE_HEIGHT 
    } = GAME_CONFIG;

    // Adjust for mobile
    const config = isMobile ? RESPONSIVE_CONFIG.mobile : RESPONSIVE_CONFIG.desktop;

    // Create engine
    const engine = Matter.Engine.create({
      gravity: { x: 0, y: GAME_CONFIG.GRAVITY },
    });
    engineRef.current = engine;

    // Create renderer
    const render = Matter.Render.create({
      canvas: canvasRef.current,
      engine: engine,
      options: {
        width: config.width,
        height: config.height,
        wireframes: false,
        background: GHIBLI_COLORS.softWhite,
      },
    });
    renderRef.current = render;

    // Scale factor for positioning
    const scaleX = config.width / CANVAS_WIDTH;
    const scaleY = config.height / CANVAS_HEIGHT;

    // Create walls
    const walls = [
      // Left wall
      Matter.Bodies.rectangle(
        (WALL_WIDTH / 2) * scaleX,
        (CANVAS_HEIGHT / 2) * scaleY,
        WALL_WIDTH * scaleX,
        CANVAS_HEIGHT * scaleY,
        { 
          isStatic: true, 
          render: { fillStyle: GHIBLI_COLORS.wood },
          chamfer: { radius: 4 }
        }
      ),
      // Right wall
      Matter.Bodies.rectangle(
        (CANVAS_WIDTH - WALL_WIDTH / 2) * scaleX,
        (CANVAS_HEIGHT / 2) * scaleY,
        WALL_WIDTH * scaleX,
        CANVAS_HEIGHT * scaleY,
        { 
          isStatic: true, 
          render: { fillStyle: GHIBLI_COLORS.wood },
          chamfer: { radius: 4 }
        }
      ),
      // Bottom
      Matter.Bodies.rectangle(
        (CANVAS_WIDTH / 2) * scaleX,
        (CANVAS_HEIGHT - SLOT_HEIGHT / 2) * scaleY,
        CANVAS_WIDTH * scaleX,
        10 * scaleY,
        { 
          isStatic: true, 
          render: { fillStyle: GHIBLI_COLORS.wood },
          label: "floor" 
        }
      ),
    ];

    // Create pegs
    const pegPositions = calculatePegPositions();
    const pegs = pegPositions.map((pos) =>
      Matter.Bodies.circle(
        pos.x * scaleX,
        pos.y * scaleY,
        PEG_RADIUS * scaleX,
        {
          isStatic: true,
          render: { fillStyle: GHIBLI_COLORS.forest },
          restitution: GAME_CONFIG.RESTITUTION,
          friction: GAME_CONFIG.FRICTION,
          label: "peg",
        }
      )
    );
    pegsRef.current = pegs;

    // Calculate slots
    const numSlots = currentMultipliers.length;
    const slotWidth = ((CANVAS_WIDTH - 2 * WALL_WIDTH) / numSlots) * scaleX;
    const slots: { x: number; width: number }[] = [];

    // Create slot dividers
    const slotDividers: Matter.Body[] = [];
    for (let i = 0; i <= numSlots; i++) {
      const x = (WALL_WIDTH + i * (CANVAS_WIDTH - 2 * WALL_WIDTH) / numSlots) * scaleX;
      slots.push({ x: x, width: slotWidth });

      if (i > 0 && i < numSlots) {
        slotDividers.push(
          Matter.Bodies.rectangle(
            x,
            (CANVAS_HEIGHT - SLOT_HEIGHT / 2) * scaleY,
            4 * scaleX,
            SLOT_HEIGHT * scaleY,
            { 
              isStatic: true, 
              render: { fillStyle: GHIBLI_COLORS.wood },
              label: "divider",
              chamfer: { radius: 2 }
            }
          )
        );
      }
    }
    slotsRef.current = slots;

    // Create slot sensors (invisible bodies to detect landing)
    const slotSensors = currentMultipliers.map((_, index) => {
      const x = (WALL_WIDTH + index * (CANVAS_WIDTH - 2 * WALL_WIDTH) / numSlots + (CANVAS_WIDTH - 2 * WALL_WIDTH) / numSlots / 2) * scaleX;
      return Matter.Bodies.rectangle(
        x,
        (CANVAS_HEIGHT - 20) * scaleY,
        (slotWidth - 10 * scaleX),
        30 * scaleY,
        {
          isStatic: true,
          isSensor: true,
          render: { fillStyle: "transparent" },
          label: `slot-${index}`,
        }
      );
    });

    // Add all bodies to the world
    Matter.Composite.add(engine.world, [
      ...walls,
      ...pegs,
      ...slotDividers,
      ...slotSensors,
    ]);

    // Collision detection for peg glow effect
    Matter.Events.on(engine, "collisionStart", (event) => {
      event.pairs.forEach((pair) => {
        const labels = [pair.bodyA.label, pair.bodyB.label];
        const hasChip = labels.includes("chip");

        // Glow effect on peg hit
        if (labels.includes("peg") && hasChip) {
          const peg = pair.bodyA.label === "peg" ? pair.bodyA : pair.bodyB;
          peg.render.fillStyle = GHIBLI_COLORS.gold;
          setTimeout(() => {
            peg.render.fillStyle = GHIBLI_COLORS.forest;
          }, 100);
        }
      });
    });

    // Check chip position every frame to detect landing
    Matter.Events.on(engine, "afterUpdate", () => {
      if (chipRef.current) {
        const chip = chipRef.current;
        const chipY = chip.position.y;
        const chipX = chip.position.x;
        
        // Add to trail
        trailRef.current.push({ x: chipX, y: chipY, opacity: 1 });
        if (trailRef.current.length > 15) {
          trailRef.current.shift();
        }
        // Fade trail
        trailRef.current = trailRef.current.map((p, i) => ({
          ...p,
          opacity: (i + 1) / trailRef.current.length
        }));

        // Check if chip has reached the bottom
        if (chipY > (CANVAS_HEIGHT - SLOT_HEIGHT - 10) * scaleY) {
          // Calculate which slot the chip landed in
          const numSlots = currentMultipliers.length;
          const slotWidthTotal = (CANVAS_WIDTH - 2 * WALL_WIDTH) * scaleX;
          const relativeX = chipX - (WALL_WIDTH * scaleX);
          let slotIndex = Math.floor((relativeX / slotWidthTotal) * numSlots);
          
          // Clamp to valid range
          slotIndex = Math.max(0, Math.min(numSlots - 1, slotIndex));
          
          // Remove chip and notify
          Matter.Composite.remove(engine.world, chip);
          chipRef.current = null;
          trailRef.current = [];
          
          // Get multipliers for this slot
          const multiplier = currentMultipliers[slotIndex] || 0.2;
          onChipLandedRef.current(slotIndex);
        }
      }
    });

    // Custom render for slot labels and effects
    Matter.Events.on(render, "afterRender", () => {
      const ctx = render.context;
      
      // Draw trail
      if (trailRef.current.length > 1) {
        ctx.beginPath();
        ctx.moveTo(trailRef.current[0].x, trailRef.current[0].y);
        for (let i = 1; i < trailRef.current.length; i++) {
          ctx.lineTo(trailRef.current[i].x, trailRef.current[i].y);
        }
        ctx.strokeStyle = GHIBLI_COLORS.red;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.4;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Draw slot backgrounds and labels
      currentMultipliers.forEach((mult, index) => {
        const x = slots[index].x;
        const y = (CANVAS_HEIGHT - SLOT_HEIGHT) * scaleY;
        const width = slots[index].width;

        // Slot background with rounded corners
        ctx.fillStyle = getSlotColor(mult);
        ctx.globalAlpha = 0.4;
        ctx.beginPath();
        ctx.roundRect(x, y, width, SLOT_HEIGHT * scaleY, 8);
        ctx.fill();
        ctx.globalAlpha = 1;

        // Multiplier label
        ctx.fillStyle = getSlotColor(mult);
        ctx.font = `bold ${isMobile ? 10 : 12}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${mult}x`, x + width / 2, CANVAS_HEIGHT * scaleY - 25 * scaleY);
      });

      // Draw drop zone indicator
      ctx.strokeStyle = GHIBLI_COLORS.sky;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(WALL_WIDTH * scaleX, DROP_ZONE_HEIGHT * scaleY);
      ctx.lineTo((CANVAS_WIDTH - WALL_WIDTH) * scaleX, DROP_ZONE_HEIGHT * scaleY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw "Tap to Drop" text when ready
      if (!chipRef.current && canDropRef.current) {
        ctx.fillStyle = GHIBLI_COLORS.forest;
        ctx.font = isMobile ? "12px Arial" : "14px Arial";
        ctx.textAlign = "center";
        ctx.fillText("Tap to drop chip", CANVAS_WIDTH * scaleX / 2, 25 * scaleY);
      }
    });

    // Start the engine and renderer
    const runner = Matter.Runner.create();
    runnerRef.current = runner;
    Matter.Runner.run(runner, engine);
    Matter.Render.run(render);

    // Cleanup
    return () => {
      Matter.Render.stop(render);
      Matter.Runner.stop(runner);
      Matter.Engine.clear(engine);
      Matter.Composite.clear(engine.world, false);
    };
  }, [calculatePegPositions, isMobile, currentMultipliers]);

  // Handle click to drop chip
  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      if (!canDrop || !engineRef.current || chipRef.current) return;

      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const { 
        CANVAS_WIDTH, 
        CANVAS_HEIGHT, 
        CHIP_RADIUS, 
        DROP_ZONE_HEIGHT, 
        WALL_WIDTH,
        SLOT_HEIGHT 
      } = GAME_CONFIG;
      const config = isMobile ? RESPONSIVE_CONFIG.mobile : RESPONSIVE_CONFIG.desktop;
      const scaleX = config.width / CANVAS_WIDTH;

      const clickX = event.clientX - rect.left;
      const clickY = event.clientY - rect.top;

      // Clamp x position within valid range
      const minX = WALL_WIDTH + CHIP_RADIUS + 20;
      const maxX = CANVAS_WIDTH - WALL_WIDTH - CHIP_RADIUS - 20;
      const clampedX = Math.max(minX, Math.min(maxX, clickX / scaleX));

      // Only drop if clicking in the drop zone (top area)
      if (clickY > (DROP_ZONE_HEIGHT + 20) * (config.height / CANVAS_HEIGHT)) return;

      // Create chip with Ghibli red color
      const chip = Matter.Bodies.circle(
        clampedX * scaleX,
        20,
        CHIP_RADIUS * scaleX,
        {
          restitution: GAME_CONFIG.RESTITUTION,
          friction: GAME_CONFIG.FRICTION,
          render: { 
            fillStyle: GHIBLI_COLORS.red,
            strokeStyle: GHIBLI_COLORS.red,
            lineWidth: 2
          },
          label: "chip",
        }
      );

      chipRef.current = chip;
      Matter.Composite.add(engineRef.current.world, chip);
      onDropStart();
    },
    [canDrop, onDropStart, isMobile]
  );

  // Calculate canvas size based on viewport
  const getCanvasSize = () => {
    if (typeof window === 'undefined') return { width: 600, height: 700 };
    const config = window.innerWidth < 640 
      ? RESPONSIVE_CONFIG.mobile 
      : window.innerWidth < 1024 
        ? RESPONSIVE_CONFIG.tablet 
        : RESPONSIVE_CONFIG.desktop;
    return config;
  };

  const canvasSize = getCanvasSize();

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        onClick={handleClick}
        className="rounded-2xl shadow-xl cursor-pointer"
        style={{ 
          maxWidth: '100%',
          height: 'auto',
          boxShadow: '0 8px 32px rgba(139, 119, 101, 0.2)'
        }}
      />
      {/* Decorative elements */}
      <div className="absolute -top-2 -left-2 w-6 h-6 bg-white/60 rounded-full blur-sm" />
      <div className="absolute -top-2 -right-2 w-6 h-6 bg-white/60 rounded-full blur-sm" />
      <div className="absolute -bottom-2 -left-2 w-6 h-6 bg-white/60 rounded-full blur-sm" />
      <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-white/60 rounded-full blur-sm" />
    </div>
  );
}
