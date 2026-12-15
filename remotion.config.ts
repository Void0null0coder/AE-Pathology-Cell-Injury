import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(88);
Config.setCodec("h264");
Config.setCrf(18);
Config.setOverwriteOutput(true);
Config.setConcurrency(4);
