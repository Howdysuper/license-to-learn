// components/world/cockpit.ts: the view from the driver's seat: dashboard, a small screen with the time, steering wheel,
// windshield frame and the front of the hood. It is only drawn while the camera sits in the car.
import { CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, TorusGeometry } from "three";
import { block, kit, matte, picture, place, rounded, roundRect, skin, smooth, write, type Colors } from "./parts";

export const EYE = [-0.36, 1.2, 0.16] as const; // where the driver's eyes are, measured from the middle of the car

export function createCockpit(c: Colors) {
  const group = new Group(), soft = kit();
  // One outline of the dashboard, seen from the side, pulled across the whole car.
  const dash = new ExtrudeGeometry(rounded([[-1.0, 0.9], [-0.62, 0.945], [-0.47, 0.935], [-0.44, 0.88], [-0.52, 0.6], [-1.0, 0.55]], 0.03), { depth: 1.5, bevelEnabled: false }).translate(0, 0, -0.75).rotateY(-Math.PI / 2);
  soft.add(dash, "#22252c").add(block(0.42, 0.03, 0.2, 0.014), "#1a1c22", place(EYE[0], 1.062, -0.6, 0, 0.1)).add(block(0.46, 0.13, 0.05, 0.02), "#14161a", place(EYE[0], 0.985, -0.66, 0, -0.16));
  for (const x of [-0.05, 0.14, 0.6]) soft.add(block(0.15, 0.045, 0.03, 0.012), "#0c0d10", place(x, 0.925, -0.52, 0, 0.5)); // air vents
  // The frame around the windshield.
  for (const s of [-1, 1]) soft.add(block(0.05, 1.05, 0.07, 0.018), "#17191e", place(s * 0.8, 1.2, -0.62, 0, 0.94, s * 0.12));
  soft.add(block(1.3, 0.06, 0.16, 0.025), "#1b1d23", place(0, 1.475, -0.28, 0, 0.3));
  group.add(soft.mesh(matte({ roughness: 0.7 })));

  const hood = new Mesh(smooth(skin(28, 20, (u, v) => { const x = u * 2 - 1, far = v; return [x * 0.8, 0.79 + 0.165 * Math.sqrt(1 - Math.abs(x) ** 3.4) * Math.sqrt(Math.max(0, 1 - far ** 4)), -0.68 - far * 1.34]; })), new MeshPhysicalMaterial({ color: c.yellow, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08, side: DoubleSide }));
  group.add(hood);

  const wheel = new Group(), rim = kit();
  rim.add(new TorusGeometry(0.182, 0.0145, 14, 64), "#26292f").add(new CylinderGeometry(0.058, 0.066, 0.03, 28).rotateX(Math.PI / 2), "#1c1f25");
  for (const a of [0, Math.PI, -Math.PI / 2]) rim.add(block(0.13, 0.03, 0.014, 0.006), "#2e323a", place(Math.cos(a) * 0.115, Math.sin(a) * 0.115, 0, 0, 0, a));
  wheel.add(rim.mesh(matte({ roughness: 0.55 })));
  const tilt = new Group().add(wheel);
  tilt.position.set(EYE[0], 0.79, -0.4);
  tilt.rotation.x = -0.42;
  group.add(tilt);

  const W = 380, H = 104, map = picture(W, H, () => {}, 2), pen = (map.image as HTMLCanvasElement).getContext("2d")!;
  const screen = new Mesh(new PlaneGeometry(0.38, 0.104), new MeshStandardMaterial({ color: "#050608", emissiveMap: map, emissive: "#ffffff", emissiveIntensity: 1, roughness: 0.2 }));
  screen.position.set(EYE[0], 0.992, -0.629);
  screen.rotation.x = -0.16;
  group.add(screen);
  let shown = "";
  return {
    group,
    steer(angle: number) { wheel.rotation.z = angle; },
    /** The clock runs on the same times as the captions. */
    clock(time: string, beams: boolean) {
      if (shown === time + beams) return;
      shown = time + beams;
      pen.setTransform(2, 0, 0, 2, 0, 0);
      pen.fillStyle = "#07090c"; pen.fillRect(0, 0, W, H);
      pen.fillStyle = c.yellow; write(pen, time, 150, 54, 250, 62);
      pen.fillStyle = beams ? "#5aa2ff" : "#2a313c"; roundRect(pen, 296, 32, 62, 42, 8); pen.fill();
      pen.fillStyle = "#07090c"; write(pen, "HIGH", 327, 53, 50, 22);
      map.needsUpdate = true;
    },
  };
}
