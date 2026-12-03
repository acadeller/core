// The Spark app's characters as their parts, so the site can move them the way the app does.
// The numbers are the app's own (TownResidentRig in TownBoardArt.swift), in image pixels of
// each character's full canvas; the part images are in public/images/spark/rig/.

type Point = [x: number, y: number];
type Size = [width: number, height: number];

export interface RigLimb {
  /** Top left of the limb's image in the canvas. */
  origin: Point;
  /** Where it turns: shoulder or hip. */
  joint: Point;
  size: Size;
}

export interface RigExtra {
  part: string;
  origin: Point;
  /** What it turns or grows about. */
  pivot: Point;
  size: Size;
  motion: "flap" | "flicker" | "glow";
  /** Seconds for one full beat (flap, glow). */
  period?: number;
  /** Degrees each way (flap). */
  degrees?: number;
  /** Over the face rather than behind the body. */
  front?: boolean;
  /** A right-hand wing: flaps the other way round. */
  mirrored?: boolean;
}

export interface Rig {
  canvas: Size;
  /** The part of the canvas the character fills: [x, y, width, height]. */
  crop: [number, number, number, number];
  face: { origin: Point; size: Size };
  /** There's a `face-closed` image for blinking. */
  closedFace: boolean;
  /** Arms drawn here instead of taken from the arm images (the shape is in Rig.astro): where
   *  each drawing's box is in the canvas, and the shoulder it turns about. */
  drawnArms?: {
    size: Size;
    /** Degrees each arm leans out from straight down when at rest. */
    lean: number;
    left: { origin: Point; pivot: Point };
    right: { origin: Point; pivot: Point };
  };
  /** Eyelids drawn over the face where there's no closed face: [x, y, width, height] in the face image. */
  lids?: [number, number, number, number][];
  armLeft: RigLimb;
  armRight: RigLimb;
  legLeft: RigLimb;
  legRight: RigLimb;
  extras: RigExtra[];
}

export type RigKind = "spark" | "frog" | "mushroom" | "firefly" | "moth" | "candle" | "cloud";

const NEIGHBOUR_CROP: Rig["crop"] = [160, 180, 920, 1010];

function neighbour(
  face: Point,
  faceSize: Size,
  limbs: [Point, Point][],
  armSize: Size,
  legSize: Size,
  extras: RigExtra[] = [],
): Rig {
  const limb = (i: number, size: Size): RigLimb => ({ origin: limbs[i][0], joint: limbs[i][1], size });
  return {
    canvas: [1240, 1240],
    crop: NEIGHBOUR_CROP,
    face: { origin: face, size: faceSize },
    closedFace: true,
    armLeft: limb(0, armSize),
    armRight: limb(1, armSize),
    legLeft: limb(2, legSize),
    legRight: limb(3, legSize),
    extras,
  };
}

export const rigs: Record<RigKind, Rig> = {
  spark: {
    canvas: [1235, 1244],
    crop: [240, 50, 755, 1135],
    face: { origin: [398, 383], size: [475, 433] },
    closedFace: false,
    lids: [
      [4, 6, 190, 236],
      [289, 0, 186, 240],
    ],
    armLeft: { origin: [270, 712], joint: [398, 742], size: [203, 262] },
    armRight: { origin: [776, 713], joint: [845, 743], size: [202, 261] },
    // Spark's arm images were cut out of a finished drawing: they have no shoulder, just a
    // ragged end where the body was. That's fine for the app, which only swings them a
    // little, but here Spark waves and cheers, and a lifted arm showed the cut. So the site
    // draws Spark's arms itself, with a round shoulder, and puts them where the artwork has
    // them: the shoulder tucked under the bulb just above the socket (the same point the
    // app turns the arm about), the arm leaning out from there.
    drawnArms: {
      size: [140, 310],
      lean: 22,
      left: { origin: [342, 683], pivot: [412, 743] },
      right: { origin: [758, 683], pivot: [828, 743] },
    },
    legLeft: { origin: [412, 916], joint: [540, 1004], size: [192, 255] },
    legRight: { origin: [644, 915], joint: [709, 1004], size: [192, 256] },
    extras: [],
  },
  moth: neighbour(
    [478, 772], [284, 156],
    [[[369, 838], [446, 930]], [[730, 838], [794, 930]], [[517, 891], [566, 1010]], [[625, 891], [674, 1010]]],
    [141, 215], [98, 279],
    [
      { part: "wing-left", origin: [172, 443], pivot: [480, 820], size: [400, 647], motion: "flap", degrees: 8, period: 1.4 },
      { part: "wing-right", origin: [668, 443], pivot: [760, 820], size: [400, 647], motion: "flap", degrees: 8, period: 1.4, mirrored: true },
    ],
  ),
  frog: neighbour(
    [442, 597], [356, 207],
    [[[310, 799], [392, 900]], [[780, 799], [848, 900]], [[481, 903], [538, 1030]], [[645, 903], [702, 1030]]],
    [150, 241], [114, 267],
  ),
  firefly: neighbour(
    [484, 576], [272, 152],
    [[[447, 805], [530, 884]], [[651, 805], [710, 884]], [[539, 961], [580, 1072]], [[619, 961], [660, 1072]]],
    [142, 208], [82, 209],
    [
      { part: "glow", origin: [400, 790], pivot: [620, 1010], size: [440, 440], motion: "glow", period: 2.2 },
      { part: "wing-left", origin: [257, 744], pivot: [552, 890], size: [346, 321], motion: "flap", degrees: 11, period: 0.32 },
      { part: "wing-right", origin: [637, 744], pivot: [688, 890], size: [346, 321], motion: "flap", degrees: 11, period: 0.32, mirrored: true },
    ],
  ),
  mushroom: neighbour(
    [500, 811], [240, 138],
    [[[383, 827], [466, 912]], [[713, 827], [774, 912]], [[515, 923], [562, 1040]], [[631, 923], [678, 1040]]],
    [144, 219], [94, 247],
  ),
  candle: neighbour(
    [503, 763], [234, 134],
    [[[392, 788], [474, 872]], [[706, 788], [766, 872]], [[520, 924], [566, 1040]], [[628, 924], [674, 1040]]],
    [142, 217], [92, 246],
    [{ part: "flame", origin: [529, 189], pivot: [620, 452], size: [182, 292], motion: "flicker", front: true }],
  ),
  cloud: neighbour(
    [503, 809], [246, 142],
    [[[274, 839], [352, 922]], [[826, 839], [888, 922]], [[523, 933], [566, 1046]], [[637, 933], [680, 1046]]],
    [140, 200], [86, 237],
  ),
};
