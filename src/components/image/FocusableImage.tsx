import { StyleSheet, TouchableOpacity, View } from "react-native";
import { ExpoImageComponent } from "./ExpoImageComponent";
import { IMAGE_NATIVE_PRESET } from "@/config/config";
import { RNImageComponent } from "./RNImageComponent";
import { useState } from "react";
import { colors } from "@/config/colors";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { ImageViewProps } from "./types";

// An image component with an additional, animated focus box
// - Currently used exclusively on TV version
export default function FocusableImage({ uri, itemSize }: ImageViewProps) {
  const [isFocused, setIsFocused] = useState<boolean>(false);

  // Animation state - focus box offset
  const focusOffset = useSharedValue<number>(0);
  const focusOffsetMaxValue = itemSize * 0.06;

  const onGainedFocus = () => {
    setIsFocused(true);

    focusOffset.value = withSpring(focusOffsetMaxValue);
  };

  const onLostFocus = () => {
    setIsFocused(false);

    focusOffset.value = 0;
  };

  // Select image native component
  const imageComponent =
    IMAGE_NATIVE_PRESET === "expo" ? (
      <ExpoImageComponent uri={uri} itemSize={itemSize} />
    ) : (
      <RNImageComponent uri={uri} itemSize={itemSize} />
    );

  const focusBoxAnimation = useAnimatedStyle(() => {
    return {
      top: -focusOffset.value,
      left: -focusOffset.value,
      width: itemSize + 2 * focusOffset.value,
      height: itemSize + 2 * focusOffset.value,
    };
  });

  return (
    <View style={styles.imageContainer}>
      <TouchableOpacity
        onFocus={onGainedFocus}
        onBlur={onLostFocus}
        activeOpacity={0.5}
      >
        {imageComponent}
      </TouchableOpacity>
      {isFocused && (
        <Animated.View
          style={[
            styles.focusBox,
            {
              width: itemSize,
              height: itemSize,
              borderWidth: itemSize * 0.045,
            },
            focusBoxAnimation,
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  imageContainer: {
    position: "relative",
  },
  focusBox: {
    position: "absolute",
    top: 0,
    left: 0,
    zIndex: 2,
    borderColor: colors.blue,
  },
});
