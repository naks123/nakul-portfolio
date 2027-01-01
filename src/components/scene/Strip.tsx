import PixelCar from "@/components/cars/PixelCar";
import Container from "@/components/Container";
import { cars } from "@/content/cars";
import { lampOf } from "@/lib/sprite";
import Layer from "./Layer";
import { VIEWS, type View, type ViewName } from "./views";
import "./scene.css";

/**
 * The top of every page but the home page: its title in the sky over a still
 * strip of the landscape. Nothing in it moves, and it needs no script.
 */
export default function Strip({ view, title, above, children }: { view: ViewName; title: string; above?: React.ReactNode; children?: React.ReactNode }) {
  const { car, at, farms, field, poles, cloud, closed }: View = VIEWS[view];
  const sprite = cars.find((c) => c.id === car)!;
  const lamp = lampOf(sprite);

  return (
    <header className="strip on-sky">
      <div
        className="scene"
        aria-hidden="true"
        data-closed={closed}
        style={{ "--at": `${at}%`, "--cols": sprite.rows[0].length, "--half": Math.floor(sprite.rows[0].length / 2), "--cloud": cloud, "--rows": sprite.rows.length, "--lamp-x": lamp.x, "--lamp-y": lamp.y } as React.CSSProperties}
      >
        <div className="scene-still">
          <Layer name="sky" tiled />
          <Layer name="stars-left" tiled />
          <Layer name="stars-right" tiled />
          <Layer name="stars-low" tiled />
          <Layer name="moon" />
          <Layer name="cloudlets" tiled />
          {cloud === undefined ? null : <Layer name="cloud" />}
          <Layer name="ridge" tiled />
          <Layer name="farms" tiled style={{ "--barn": farms } as React.CSSProperties} />
          <Layer name={field} />
          <Layer name="poles" tiled style={{ left: `calc(${poles - 232} * var(--px))` }} />
          <Layer name="road" tiled />
          <div className="scene-car">
            <PixelCar id={car} className="block size-full" />
          </div>
          {closed ? <Layer name="barrier" /> : <Layer name="beam" />}
          <Layer name="verge" tiled />
        </div>
      </div>
      <Container className="relative pt-5 md:pt-8">
        <div className="sky-words">
          {above}
          <h1 className="text-title font-extrabold">{title}</h1>
          {children}
        </div>
      </Container>
    </header>
  );
}
