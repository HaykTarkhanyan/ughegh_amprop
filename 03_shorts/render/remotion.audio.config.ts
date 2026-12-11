/**
 * Config for audio-only renders (`--codec=wav --config=remotion.audio.config.ts`): remotion.config.ts sets an x264
 * preset, which Remotion refuses with an audio codec. Used to fix a final's sound without rendering its picture again
 * (2026-12-12, bulls_cows: the moo cut at 1.5 s); mux the WAV onto the final with ffmpeg -c:v copy.
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
