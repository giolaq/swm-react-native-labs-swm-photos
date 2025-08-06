import { EmptyGalleryList } from "@/components/EmptyGalleryList";
import { ImagesGalleryContainer } from "@/components/ImagesGalleryContainer";
import { ExpoImageComponent } from "@/components/image/ExpoImageComponent";
import FocusableImage from "@/components/image/FocusableImage";
import { colors } from "@/config/colors";
import { LAUNCH_GALLERY_ON_START } from "@/config/constants";
import { scaledPixels } from "@/hooks/useScale";
import { useCachedPhotos } from "@/providers/CachedPhotosProvider";
import { useGalleryUISettings } from "@/providers/GalleryUISettingsProvider";
import { FlashList } from "@shopify/flash-list";
import * as SplashScreen from "expo-splash-screen";
import { useCallback } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Platform,
  StyleSheet,
  View,
} from "react-native";

// We can also use static dimensions here, since the window size should never change on TV
const window = Dimensions.get("window");

/**
 * Duplicate of {@link FlashListLayout}
 */
export default function PhotosGalleryLayout() {
  const { cachedPhotos, cachedPhotosLoadingState } = useCachedPhotos();
  const {
    numberOfColumns,
    singleImageSize,
    listOffscreenDrawDistance,
    galleryGap,
  } = useGalleryUISettings();

  const ImageComponent = Platform.isTV ? FocusableImage : ExpoImageComponent;

  const renderItem = useCallback(
    ({ item }: { item: (typeof cachedPhotos)[number]; index: number }) => (
      <ImageComponent uri={item.cachedPhotoUri} itemSize={singleImageSize} />
    ),
    [singleImageSize, ImageComponent],
  );

  const keyExtractor = useCallback(
    (item: (typeof cachedPhotos)[number]) => item.originalPhotoUri,
    [],
  );

  const handleLoad = useCallback(() => {
    if (LAUNCH_GALLERY_ON_START) {
      setTimeout(() => {
        SplashScreen.hideAsync();
      }, 100);
    }
  }, []);

  // We need to explicitely handle photos loading phase to prevent some weird errors with uninitialized dimensions
  if (
    cachedPhotosLoadingState !== "COMPLETED" &&
    cachedPhotosLoadingState !== "RESTORED_FROM_CACHE"
  )
    return <LoadingScreen />;

  // We explicitely define CellRendererComponent as well as disableAutoLayout to allow to manipulate with z-index of list items
  return (
    <>
      <ImagesGalleryContainer title="Your photos">
        <FlashList
          data={cachedPhotos}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          numColumns={numberOfColumns}
          estimatedItemSize={singleImageSize}
          contentContainerStyle={{
            paddingLeft: galleryGap,
            ...(Platform.isTV && {
              paddingLeft: galleryGap + window.width * 0.05,
              paddingRight: window.width * 0.05,
              paddingTop: scaledPixels(20),
            }),
          }}
          /**
           * @see https://shopify.github.io/flash-list/docs/usage#drawdistance
           */
          drawDistance={listOffscreenDrawDistance}
          ItemSeparatorComponent={ItemSeparator}
          ListEmptyComponent={ListEmptyComponent}
          onLoad={handleLoad}
          showsVerticalScrollIndicator={false}
          CellRendererComponent={(props) => {
            const { style, children, ...rest } = props;
            return (
              <View style={style} {...rest}>
                {children}
              </View>
            );
          }}
          disableAutoLayout={true}
        />
      </ImagesGalleryContainer>
    </>
  );
}

const LoadingScreen = () => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.blue} />
    </View>
  );
};

const ItemSeparator = () => {
  const { galleryGap } = useGalleryUISettings();
  return <View style={{ height: galleryGap }} />;
};

const ListEmptyComponent = () => {
  const { singleImageSize, numberOfColumns } = useGalleryUISettings();
  return (
    <EmptyGalleryList
      itemSize={singleImageSize}
      numberOfColumns={numberOfColumns}
      numberOfItems={100}
    />
  );
};

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
});
