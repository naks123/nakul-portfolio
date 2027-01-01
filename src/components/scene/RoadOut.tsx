import Layer from "./Layer";
import "./scene.css";

/** The still picture behind the end of the home page: the same country, looking down the road. */
export default function RoadOut() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="scene-still">
        <Layer name="sky" tiled />
        <Layer name="stars-left" tiled />
        <Layer name="stars-right" tiled />
        <Layer name="stars-low" tiled />
        <Layer name="cloudlets" tiled />
        <Layer name="out" />
      </div>
    </div>
  );
}
