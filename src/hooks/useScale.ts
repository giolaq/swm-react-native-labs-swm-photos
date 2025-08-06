import { Dimensions } from "react-native";
import { UI_DESIGN_PRESET, UI_SCALING_METHOD } from "@/config/config";

// Helper definition - screen resolution
export type Resolution = { width: number; height: number };

// Helper function - calculates screen diagonal size
export function diagonal(res: Resolution) {
  return Math.sqrt(res.width * res.width + res.height + res.height);
}

/**
 *  Full HD preset - for designing on both web & TV
 * - Most of TV resolutions have similar proportions, so it should fit in well
 */
const presetFullHD: Resolution = {
  width: 1920,
  height: 1080,
};

/**
 * Preset for disigning on tablets - based on Google Pixel Tablet
 */
const presetTablet: Resolution = {
  width: 1200,
  height: 800,
};

/**
 * Preset for designing on mobile phones - based on Google Pixel 9
 * - A default preset if none explicitly selected
 */
const presetPhone: Resolution = {
  width: 412,
  height: 924,
};
const currentPreset =
  UI_DESIGN_PRESET === "tablet"
    ? presetTablet
    : UI_DESIGN_PRESET === "fullhd"
      ? presetFullHD
      : presetPhone;

/**
 * Current window size
 * - Note that we use a static window size here - but it's fine as long as we scale just by window height
 */
const window = {
  width: Dimensions.get("window").width,
  height: Dimensions.get("window").height,
};

/**
 * Scale function factory
 * - Each scaler scales pixels relatively to given preset by either window height or diagonal proportions
 */
const createScaler = (
  designPreset: Resolution,
  method: "height" | "diagonal",
) => {
  const RESOLUTIONS_PROPORTION =
    method === "height"
      ? window.height / designPreset.height
      : diagonal(window) / diagonal(designPreset);
  return (size: number) => RESOLUTIONS_PROPORTION * size;
};

// Create a scaling function for external usage
export const scaledPixels = createScaler(currentPreset, UI_SCALING_METHOD);
