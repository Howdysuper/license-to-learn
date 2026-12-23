// components/road/ribbon.ts: a flat strip that can be reshaped while you watch. Lab L3 lays its roads and lines with it.
import { BufferAttribute, BufferGeometry, Mesh, type Material } from "three";

type Point = [number, number];
export type Ribbon = Mesh<BufferGeometry, Material> & { lay: (line: Point[], half: (i: number) => number) => void };

/** A strip that follows a line of [x, z] points. `lay` can be called again to change its path or its width. */
export function ribbon(count: number, material: Material, y = 0): Ribbon {
  const shape = new BufferGeometry();
  const at = new BufferAttribute(new Float32Array(count * 6), 3);
  shape.setAttribute("position", at);
  shape.setAttribute("normal", new BufferAttribute(Float32Array.from({ length: count * 6 }, (_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  shape.setIndex(Array.from({ length: count - 1 }, (_, i) => [0, 1, 2, 1, 3, 2].map((k) => i * 2 + k)).flat());
  const mesh = new Mesh(shape, material);
  mesh.frustumCulled = false;
  return Object.assign(mesh, {
    lay(line: Point[], half: (i: number) => number) {
      line.forEach(([x, z], i) => {
        const a = line[Math.max(0, i - 1)], b = line[Math.min(count - 1, i + 1)], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const sideX = ((b[1] - a[1]) / long) * half(i), sideZ = ((b[0] - a[0]) / long) * half(i);
        at.setXYZ(i * 2, x + sideX, y, z - sideZ);
        at.setXYZ(i * 2 + 1, x - sideX, y, z + sideZ);
      });
      at.needsUpdate = true;
    },
  });
}
/** The yellow center line: every other piece of a thin ribbon. */
export function dashes(count: number, material: Material): Ribbon {
  const strip = ribbon(count * 2, material, 0.03);
  strip.geometry.setIndex(Array.from({ length: count }, (_, i) => [0, 1, 2, 1, 3, 2].map((k) => i * 4 + k)).flat());
  return strip;
}
