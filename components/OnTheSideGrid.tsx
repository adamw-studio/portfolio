import Image from "next/image";

// Figma 25:2470 ("// on the side"): a full-width, three-across grid of
// project stills — five 276px rows and one 488px row (the exhibition
// pieces). Replaces the old pannable Playground canvas.
//
// Every card keeps Figma's own proportions at any width: the card is a
// size container (`cqw` = 1% of the card's own width) with a fixed aspect
// ratio, and every placed image is positioned in cqw converted from
// Figma's pixel offsets (cards are 453.333px wide there: (1392 - 2*16)/3).
// So the crops in the design hold from a phone to a wide desktop, with no
// breakpoint-specific numbers beyond the column count.
const REF_W = 453.333;
const q = (px: number) => `${((px / REF_W) * 100).toFixed(3)}cqw`;

type Box = { x: number; y: number; w: number; h: number };

type Item = {
  src: string;
  alt: string;
  /** Card height in Figma px (276 or 488) — only sets the aspect ratio. */
  h: 276 | 488;
  /** Surface behind the image (CSS colour); defaults to the page bg token. */
  bg?: string;
  /** Omitted: the image covers the whole card. Otherwise it's placed like Figma does. */
  place?: Box & { rotate?: number; imgW?: number; imgH?: number };
};

const ROWS: Item[][] = [
  [
    { src: "box-insights", alt: "Beyond the Box shoe packaging", h: 276, place: { x: -56, y: -61, w: 563, h: 395 } },
    {
      src: "notebooks",
      alt: "Beyond the Box booklets and notebook mockups",
      h: 276,
      place: { x: -41.33, y: -60, w: 533, h: 393 },
    },
    { src: "tag-mockup", alt: "Beyond the Box hang tags", h: 276, place: { x: -37.67, y: -39, w: 526, h: 351 } },
  ],
  [
    { src: "r2-1", alt: "Patterned gift boxes in sage and rust", h: 276 },
    { src: "r2-2", alt: "Beyond the Box logotype on black", h: 276 },
    { src: "r2-3", alt: "Cardboard box with a printed card", h: 276 },
  ],
  [
    { src: "r3-1", alt: "Booklet spreads laid out in 3D", h: 276 },
    { src: "r3-2", alt: "Booklet layout on a grid", h: 276 },
    { src: "r3-3", alt: "Phone showing the Beyond the Box app", h: 276 },
  ],
  [
    // Rotated -30deg: Figma exports a wrapper sized to the rotated bounds
    // (482.31 x 382.385) with the 453 x 180 image centred and turned
    // inside it, so the same two boxes are reproduced here.
    {
      src: "exhibition-1",
      alt: "Exhibition poster, tilted",
      h: 488,
      place: { x: -15, y: 52, w: 482.31, h: 382.385, rotate: -30, imgW: 453, imgH: 180 },
    },
    { src: "borito", alt: "Exhibition poster in black type", h: 488, place: { x: -1.33, y: -126, w: 476, h: 614 } },
    { src: "exhibition-2", alt: "Exhibition invitation card", h: 488, place: { x: 17.33, y: 160, w: 415, h: 165 } },
  ],
  [
    { src: "r5-1", alt: "Yellow number 21 mark", h: 276 },
    { src: "r5-2", alt: "White number 21 mark with a photo detail", h: 276, bg: "#0d0d0d" },
    { src: "r5-3", alt: "White number 21 mark with a second photo detail", h: 276, bg: "#0d0d0d" },
  ],
];

// Three columns from md up (Figma's layout); a single column below, where
// three cards across would be thumbnails.
const SIZES = "(min-width: 768px) 33vw, 100vw";

// Hover zoom: the artwork scales up inside its card (the card clips it).
// Slow, strong ease-out so it settles rather than snaps, and it reverses
// on leave because it's a transition, not a keyframe. group-hover only
// applies on devices that can hover (Tailwind gates it), and reduced
// motion keeps the image still.
const ZOOM =
  "transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100";

function Card({ item, priority }: { item: Item; priority: boolean }) {
  const { src, alt, h, bg, place } = item;
  const url = `/images/side/${src}.webp`;
  return (
    <div
      className="group relative w-full overflow-hidden rounded-lg border border-border-subtle bg-bg-default [container-type:inline-size]"
      style={{ aspectRatio: `${REF_W} / ${h}`, backgroundColor: bg }}
    >
      {!place ? (
        <Image src={url} alt={alt} fill sizes={SIZES} priority={priority} className={`object-cover ${ZOOM}`} />
      ) : place.rotate ? (
        <div
          className={`absolute flex items-center justify-center ${ZOOM}`}
          style={{ left: q(place.x), top: q(place.y), width: q(place.w), height: q(place.h) }}
        >
          <div
            className="relative flex-none"
            style={{ width: q(place.imgW!), height: q(place.imgH!), transform: `rotate(${place.rotate}deg)` }}
          >
            <Image src={url} alt={alt} fill sizes={SIZES} priority={priority} className="object-cover" />
          </div>
        </div>
      ) : (
        <div
          className={`absolute ${ZOOM}`}
          style={{ left: q(place.x), top: q(place.y), width: q(place.w), height: q(place.h) }}
        >
          <Image src={url} alt={alt} fill sizes={SIZES} priority={priority} className="object-cover" />
        </div>
      )}
    </div>
  );
}

export default function OnTheSideGrid() {
  return (
    <div className="flex flex-col gap-4 md:grid md:grid-cols-3">
      {ROWS.flat().map((item, i) => (
        <Card key={item.src} item={item} priority={i < 3} />
      ))}
    </div>
  );
}
