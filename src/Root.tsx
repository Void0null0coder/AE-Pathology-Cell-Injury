import { Composition } from "remotion";
import { CellInjury, DURATION } from "./CellInjury";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="CellInjury"
    component={CellInjury}
    durationInFrames={Math.ceil(DURATION * 30)}
    fps={30}
    width={1920}
    height={1080}
  />
);
