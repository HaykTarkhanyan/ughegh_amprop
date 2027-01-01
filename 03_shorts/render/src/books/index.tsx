// The three look samples of the book channel (05_book_lover/STYLES.md): npx remotion render src/one_book_lover.tsx <Id> ...
import React from "react";
import { Composition } from "remotion";
import "../theme";
import { LEN } from "./common";
import { Carved, CarvedMore } from "./Carved";
import { Letters } from "./Letters";
import { Birds } from "./Birds";

const S: [string, React.FC][] = [["BookCarved", Carved], ["BookLetters", Letters], ["BookBirds", Birds], ["BookCarvedMore", CarvedMore]];
export const Root = () => <>{S.map(([id, C]) => <Composition key={id} id={id} component={C} durationInFrames={Math.round(LEN * 30)} fps={30} width={1080} height={1920} />)}</>;
