import { colors } from "@/config/colors";
import {
  ImageStyle,
  StyleSheet,
  TextStyle,
  TouchableOpacity,
  ViewStyle,
  Platform,
  Animated,
} from "react-native";
import { Image } from "expo-image";
import { scaledPixels } from "@/hooks/useScale";
import { useRef, useState } from "react";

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
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = () => {
    setIsFocused(true);
    if (Platform.isTV) {
      Animated.spring(scaleAnim, {
        toValue: 1.1,
        useNativeDriver: true,
        tension: 300,
        friction: 10,
      }).start();
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (Platform.isTV) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 300,
        friction: 10,
      }).start();
    }
  };

  // TV-specific styles to maintain consistent colors when focused
  const tvFocusOverride = Platform.isTV && isFocused ? {
    backgroundColor: style?.backgroundColor || styles.buttonContainer.backgroundColor,
  } : {};

  const tvIconOverride = Platform.isTV && isFocused ? {
    tintColor: style?.icon?.tintColor || styles.buttonIcon.tintColor,
  } : {};

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity 
        style={[
          styles.buttonContainer, 
          style,
          tvFocusOverride
        ]} 
        onPress={onPress}
        onFocus={handleFocus}
        onBlur={handleBlur}
        activeOpacity={1}
      >
        <Image
          source={require("@/assets/images/settings-icon.png")}
          style={[
            styles.buttonIcon, 
            style?.icon,
            tvIconOverride
          ]}
        />
      </TouchableOpacity>
    </Animated.View>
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
