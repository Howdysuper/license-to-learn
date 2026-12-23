// components/world/meadow.ts: an endless flat field for Lab L3, where the road is built while you drive. The same grass and
// trees are moved ahead of you again and again, so the field never runs out and never gets heavier.
import { Color, Group, InstancedMesh, Mesh, MeshStandardMaterial, Object3D, PlaneGeometry } from "three";
import { NOISE, conifer, growing, leafy, patch, tuft } from "./land";
import { dice } from "./parts";

/** One kind of plant: how many, how far apart the repeats are, and where each one stands inside a repeat. */
type Crop = { many: InstancedMesh; every: number; room: number; at: { x: number; z: number; size: number; turn: number }[] };

export function createMeadow() {
  const group = new Group(), wind = { value: 0 }, { blades, leaves } = growing(wind), rand = dice(21), spare = new Object3D(), tint = new Color();
  const soil = new Mesh(new PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2), patch(new MeshStandardMaterial({ color: "#7f9c42", roughness: 1 }), "meadow", (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 spot;").replace("#include <begin_vertex>", "#include <begin_vertex>\nspot = (modelMatrix * vec4(position, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 spot;${NOISE}`).replace("#include <color_fragment>", `#include <color_fragment>
      float near = 1.0 - smoothstep(20.0, 90.0, length(vViewPosition));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.42, 0.12), 0.6 * bump(spot.xz * 0.05) * bump(spot.xz * 0.19 + 9.0));
      diffuseColor.rgb *= 0.84 + 0.3 * bump(spot.xz * 0.45) + near * 0.2 * (bump(spot.xz * vec2(9.0, 7.0)) - 0.5);`);
  }));
  soil.position.y = -0.05;
  soil.receiveShadow = true;
  group.add(soil);

  const crops: Crop[] = [];
  const plant = (many: InstancedMesh, every: number, room: number, size: () => number, color: () => Color) => {
    const at = Array.from({ length: many.count }, (_, i) => { many.setColorAt(i, color()); return { x: rand() * every, z: rand() * every, size: size(), turn: rand() * 6.28 }; });
    many.frustumCulled = false;
    crops.push({ many, every, room, at });
    group.add(many);
  };
  const greens = ["#ffffff", "#e8f0c8", "#d9e8b0", "#ffd98a", "#f4a860", "#cfe0c0"].map((h) => new Color(h));
  const leafy_ = () => tint.copy(greens[Math.floor(rand() ** 1.5 * greens.length)]).multiplyScalar(0.85 + rand() * 0.3);
  plant(new InstancedMesh(tuft(), blades, 9000), 66, 0, () => 0.55 + rand() * 0.75, () => tint.set(rand() < 0.25 ? "#a3a650" : "#83a046").multiplyScalar(0.85 + rand() * 0.3));
  for (const [shape, count] of [[leafy(11, 0.5), 46], [leafy(23, 0.5), 40], [conifer(3), 52], [conifer(8), 44]] as const) {
    const many = new InstancedMesh(shape, leaves, count);
    many.castShadow = true;
    plant(many, 330, 1, () => 0.9 + rand() * 0.9, leafy_);
  }

  return {
    group,
    blow(seconds: number) { wind.value = seconds; },
    /** Keeps the field around this spot. `open(x, z, room)` says whether a plant may stand there. */
    around(x: number, z: number, open: (x: number, z: number, room: number) => boolean) {
      soil.position.x = x;
      soil.position.z = z;
      for (const { many, every, room, at } of crops) {
        at.forEach((p, i) => {
          const px = p.x + every * Math.round((x - p.x) / every), pz = p.z + every * Math.round((z - p.z) / every);
          spare.position.set(px, 0, pz);
          spare.rotation.y = p.turn;
          spare.scale.setScalar(open(px, pz, room) ? p.size : 0);
          spare.updateMatrix();
          many.setMatrixAt(i, spare.matrix);
        });
        many.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
