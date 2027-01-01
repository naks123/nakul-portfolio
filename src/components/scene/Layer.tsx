import { layerStyle, type PictureName } from "./layers";

/** One still picture of a scene. scene.css places it by its name. */
export default function Layer({ name, tiled = false, style }: { name: PictureName; tiled?: boolean; style?: React.CSSProperties }) {
  return <div data-layer={name} data-tiled={tiled ? "" : undefined} className="layer" style={{ ...layerStyle(name), ...style }} />;
}
