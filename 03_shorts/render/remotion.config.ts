/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
// Frame capture and encoding quality (measured 2026-12-04, DECISIONS #30): JPEG frames at the default quality 80 plus
// crf 20 turned the dark glow gradients into a blocky staircase (longest flat run 168 px on one line); PNG frames,
// crf 16 and the slow preset keep Chrome's own dither (11 px). A --crf flag on the command line overrides this.
Config.setVideoImageFormat("png");
Config.setCrf(16);
Config.setX264Preset("slow");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
