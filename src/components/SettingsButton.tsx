import { colors } from "@/config/colors";
import {
  ImageStyle,
  StyleSheet,
  TextStyle,
  TouchableOpacity,
  ViewStyle,
} from "react-native";
import { Image } from "expo-image";
import { scaledPixels } from "@/hooks/useScale";

export type IconButtonStyles = {
  text?: TextStyle;
  icon?: ImageStyle;
} & ViewStyle;

// Button props definition
export type SettingsButtonProps = {
  onPress?: () => void;
  style?: IconButtonStyles;
};

export function SettingsButton({ onPress, style }: SettingsButtonProps) {
  return (
    <TouchableOpacity style={[styles.buttonContainer, style]} onPress={onPress}>
      <Image
        source={require("@/assets/images/settings-icon.png")}
        style={[styles.buttonIcon, style?.icon]}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  buttonContainer: {
    backgroundColor: colors.white,
    borderRadius: scaledPixels(26),
    alignItems: "center",
    justifyContent: "center",
    width: scaledPixels(52),
    height: scaledPixels(52),
    borderWidth: scaledPixels(3),
    borderColor: "transparent",
  },
  buttonText: {
    fontSize: scaledPixels(20),
    fontWeight: "bold",
    color: colors.blue,
  },
  buttonIcon: {
    width: scaledPixels(52),
    height: scaledPixels(52),
    tintColor: colors.blue,
  },
});
