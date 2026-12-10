import { Config } from "@remotion/cli/config";
import fs from "node:fs";
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer("angle");
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
if (fs.existsSync(chrome)) Config.setBrowserExecutable(chrome);
