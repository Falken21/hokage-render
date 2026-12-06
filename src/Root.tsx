import React from "react";
import { Composition } from "remotion";
import { HokageBagian1V2, HOKAGE_B1_FRAMES } from "./HokageBagian1V2";
import { HokageBagian3, HOKAGE_B3_FRAMES } from "./HokageBagian3";

export const Root: React.FC = () => (
  <>
    <Composition
      id="HokageB1"
      component={HokageBagian1V2}
      durationInFrames={HOKAGE_B1_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="HokageB3"
      component={HokageBagian3}
      durationInFrames={HOKAGE_B3_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
