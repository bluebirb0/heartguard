// Canvas primitives shared by the one-time atlas paintings.
export type Brush = OffscreenCanvasRenderingContext2D;
type Ink = string | CanvasGradient;

export function gradient(g: Brush, top: number, bottom: number, ...colors: string[]): CanvasGradient
{
    const ramp = g.createLinearGradient(0, top, 0, bottom);
    colors.forEach((color, i) => ramp.addColorStop(i / (colors.length - 1), color));
    return ramp;
}

export function oval(g: Brush, x: number, y: number, rx: number, ry: number, color: Ink, angle = 0): void
{
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    g.fill();
}

export function line(g: Brush, path: string, color: Ink, width: number): void
{
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke(new Path2D(path));
}

export function fill(g: Brush, path: string, color: Ink): void
{
    g.fillStyle = color;
    g.fill(new Path2D(path));
}

export function shape(g: Brush, path: string, color: Ink, edge = '#360b18', width = 2): void
{
    fill(g, path, color);
    line(g, path, edge, width);
}

export function halo(g: Brush, x: number, y: number, r: number, color: string): void
{
    const glow = g.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, color);
    glow.addColorStop(1, color.slice(0, 7) + '00');
    oval(g, x, y, r, r, glow);
}
