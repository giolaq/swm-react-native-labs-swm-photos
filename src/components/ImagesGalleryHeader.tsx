import { colors } from "@/config/colors";
import { BUILD_TYPE, USE_WIDE_SCREEN } from "@/config/constants";
import { scaledPixels } from "@/hooks/useScale";
import { useCachedPhotos } from "@/providers/CachedPhotosProvider";
import { useGalleryUISettings } from "@/providers/GalleryUISettingsProvider";
import { useScreenDimensions } from "@/providers/ScreenDimensionsProvider/ScreenDimensionsProvider";
import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { Loader, LoaderPlaceholder } from "./Loader";
import { SettingsButton } from "./SettingsButton";

export type ImagesGalleryHeaderProps = {
  /**
   * Main text on the header
   * @default "Your photos"
   */
  title?: string;
  /**
   * Subtext on the header
   * @default `{cachedPhotos.length} items`
   */
  subtitle?: string;
};

export const ImagesGalleryHeader = ({
  title = "Your photos",
  subtitle,
}: ImagesGalleryHeaderProps) => {
  // Screen size for some responsivness
  const window = useScreenDimensions();

  const { cachedPhotos, cachedPhotosLoadingState } = useCachedPhotos();
  const { galleryGap } = useGalleryUISettings();

  // Wide screen version - for both TV & web
  if (USE_WIDE_SCREEN) {
    const subtitleText = subtitle ?? `${cachedPhotos.length} items in galery`;

    return (
      <>
        <View
          style={[
            styles.header,
            styles.headerWideScreen,
            {
              left: window.width * 0.05,
              right: window.width * 0.05,
              paddingHorizontal: galleryGap,
            },
          ]}
        >
          <View style={styles.headerBarWideScreen}>
            <Text style={styles.headerTextWideScreen}>SWM Photos</Text>
            {BUILD_TYPE === "dev" && (
              <Link href="/settings" asChild>
                <SettingsButton />
              </Link>
            )}
          </View>
          {(cachedPhotosLoadingState === "COMPLETED" ||
            cachedPhotosLoadingState === "RESTORED_FROM_CACHE") && (
            <Text style={styles.headerSubtitleWideScreen}>{subtitleText}</Text>
          )}
          {(cachedPhotosLoadingState === "CALCULATING" ||
            cachedPhotosLoadingState === "RESTORING_FROM_CACHE") && <Loader />}
        </View>
      </>
    );
  }

  const subtitleText = subtitle ?? `${cachedPhotos.length} items`;

  return (
    <>
      <View style={[styles.header, styles.headerMobile]}>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTextMobile}>{title}</Text>
          <Text style={styles.headerSubtitleMobile}>{subtitleText}</Text>
        </View>
        {cachedPhotosLoadingState === "CALCULATING" ||
        cachedPhotosLoadingState === "RESTORING_FROM_CACHE" ? (
          <Loader />
        ) : (
          <LoaderPlaceholder />
        )}
        {BUILD_TYPE === "dev" && (
          <Link href="/settings" asChild>
            <SettingsButton
              style={{
                backgroundColor: colors.blue,
                icon: {
                  tintColor: colors.white,
                },
              }}
            />
          </Link>
        )}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  headerMobile: {
    backgroundColor: colors.blue,
    padding: scaledPixels(16),
    borderBottomLeftRadius: scaledPixels(16),
    borderBottomRightRadius: scaledPixels(16),
    justifyContent: "flex-start",
    gap: scaledPixels(16),
  },
  headerWideScreen: {
    height: scaledPixels(90),
    justifyContent: "space-between",
    backgroundColor: "transparent",
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTextMobile: {
    color: colors.white,
    fontFamily: "Aeonik-Medium",
    fontSize: scaledPixels(30),
    lineHeight: scaledPixels(36),
    marginBottom: scaledPixels(8),
  },
  headerSubtitleMobile: {
    color: colors.white,
    fontFamily: "Aeonik-Regular",
    fontSize: scaledPixels(16),
    lineHeight: scaledPixels(24),
  },
  headerBarWideScreen: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    gap: scaledPixels(20),
  },
  headerTextWideScreen: {
    color: colors.blue,
    fontSize: scaledPixels(40),
    fontWeight: "600",
  },
  headerSubtitleWideScreen: {
    color: colors.blue,
    fontSize: scaledPixels(20),
  },
});
