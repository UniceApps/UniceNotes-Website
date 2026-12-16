// chaque matière garde sa couleur (port de src/utils/color.ts de l'app)
export function stringToColour(str: string): string {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
  let c = '#';
  for (let j = 0; j < 3; j++) {
    const v = (h >> (j * 8)) & 0xff;
    c += Math.round(v + (255 - v) * 0.5).toString(16).padStart(2, '0');
  }
  return c;
}
