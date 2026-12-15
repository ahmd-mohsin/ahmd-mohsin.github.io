import { CSSProperties } from "react";

export interface SpriteSheet {
  /** Path under /public. */
  src: string;
  cols: number;
  rows: number;
  /** Source frame size in the sheet, in pixels. */
  frameW: number;
  frameH: number;
  fps: number;
}

/**
 * Sprite sheets live in /public/sprites. Each one is a grid of equal frames
 * read left-to-right, top-to-bottom. Add new characters here.
 */
export const sprites = {
  /** Working at the laptop, sipping coffee. 32 frames, 8 fps. */
  typingCoffee: {
    src: "/sprites/typing-coffee.webp",
    cols: 8,
    rows: 4,
    frameW: 258,
    frameH: 246,
    fps: 8,
  },
  /** A wizard writing a spell, for the Writing pages. 32 frames, 8 fps. */
  wizardWriting: {
    src: "/sprites/wizard-writing.webp",
    cols: 8,
    rows: 4,
    frameW: 224,
    frameH: 242,
    fps: 8,
  },
  /** Bench press and a drink, for the Body page. 32 frames, 8 fps. */
  benchPress: {
    src: "/sprites/bench-press.webp",
    cols: 8,
    rows: 4,
    frameW: 307,
    frameH: 242,
    fps: 8,
  },
  /** Working at a desk and lifting, for the Body page header. 32 frames, 8 fps. */
  workAndLift: {
    src: "/sprites/work-and-lift.webp",
    cols: 8,
    rows: 4,
    frameW: 242,
    frameH: 246,
    fps: 8,
  },
  /** Spinning a key, with a signal: the home-page hero. 32 frames, 8 fps. */
  keySpin: {
    src: "/sprites/key-spin.webp",
    cols: 8,
    rows: 4,
    frameW: 296,
    frameH: 239,
    fps: 8,
  },
  /** Coding at a workspace with multiple screens, for the home-page hero. 32 frames, 8 fps. */
  typingCoding: {
    src: "/sprites/typing-coding.webp",
    cols: 8,
    rows: 4,
    frameW: 316,
    frameH: 212,
    fps: 8,
  },
  /** Playing a soccer video game with a controller, for the Hobbies section. 32 frames, 8 fps. */
  soccerGaming: {
    src: "/sprites/soccer-gaming.webp",
    cols: 8,
    rows: 4,
    frameW: 316,
    frameH: 183,
    fps: 8,
  },
} satisfies Record<string, SpriteSheet>;

/**
 * Sprite — plays a grid sprite sheet with pure CSS: the x position steps
 * across one row, and the y position steps down a row each time x wraps.
 * Honors prefers-reduced-motion (see globals.css), where it shows frame 0.
 */
export function Sprite({
  sheet,
  width,
  className,
  label,
}: {
  sheet: SpriteSheet;
  /** Rendered width in CSS pixels. Height follows the frame aspect ratio. */
  width: number;
  className?: string;
  label?: string;
}) {
  const scale = width / sheet.frameW;
  const height = Math.round(sheet.frameH * scale);
  const frames = sheet.cols * sheet.rows;
  const rowSeconds = sheet.cols / sheet.fps;
  const totalSeconds = frames / sheet.fps;

  const style = {
    width,
    height,
    backgroundImage: `url(${sheet.src})`,
    backgroundSize: `${sheet.cols * width}px ${sheet.rows * height}px`,
    "--sprite-cols": sheet.cols,
    "--sprite-rows": sheet.rows,
    "--sprite-w": `${width}px`,
    "--sprite-h": `${height}px`,
    "--sprite-row-s": `${rowSeconds}s`,
    "--sprite-total-s": `${totalSeconds}s`,
  } as CSSProperties;

  return (
    <div
      role="img"
      aria-label={label}
      className={["sprite", className].filter(Boolean).join(" ")}
      style={style}
    />
  );
}
