import { EmptyGalleryList } from "@/components/EmptyGalleryList";
import { ImagesGalleryContainer } from "@/components/ImagesGalleryContainer";
import { NoPhotosMessage } from "@/components/NoPhotosMessage";
import { ExpoImageComponent } from "@/components/image/ExpoImageComponent";
import FocusableImage from "@/components/image/FocusableImage";
import { scaledPixels } from "@/hooks/useScale";
import { useCachedPhotos } from "@/providers/CachedPhotosProvider";
import { CachedPhotoType } from "@/providers/CachedPhotosProvider/cache-service";
import { useGalleryUISettings } from "@/providers/GalleryUISettingsProvider";
import { useMediaLibraryPhotos } from "@/providers/MediaLibraryPhotosProvider";
import { FlashList } from "@shopify/flash-list";
import * as SplashScreen from "expo-splash-screen";
import React, { useCallback, useEffect, useState } from "react";
import { Dimensions, Platform, View } from "react-native";

// We can also use static dimensions here, since the window size should never change on TV
const window = Dimensions.get("window");

/**
 * Duplicate of {@link FlashListLayout}
 */
export default function PhotosGalleryLayout() {
  const { cachedPhotos, cachedPhotosLoadingState } = useCachedPhotos();
  const { mediaLibraryPhotos, mediaLibraryLoadingState } = useMediaLibraryPhotos();
  const [displayedPhotos, setDisplayedPhotos] = useState<CachedPhotoType[]>([]);
  const {
    numberOfColumns,
    singleImageSize,
    listOffscreenDrawDistance,
    galleryGap,
  } = useGalleryUISettings();

  // Perform a deferred update to overcome any race condition problems during FlashList rendering
  useEffect(() => {
    const id = setTimeout(() => setDisplayedPhotos(cachedPhotos), 200);
    return () => clearTimeout(id);
  }, [cachedPhotos]);

  // Select an appropriate image component for current platform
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
    setTimeout(() => {
      SplashScreen.hideAsync();
    }, 100);
  }, []);

  // Determine if we should show the "No Photos" message
  const shouldShowNoPhotosMessage = 
    mediaLibraryLoadingState === "COMPLETED" && 
    mediaLibraryPhotos.length === 0;

  // Determine if we should show loading skeletons
  const shouldShowLoadingSkeletons = 
    mediaLibraryLoadingState !== "COMPLETED" || 
    (mediaLibraryPhotos.length > 0 && cachedPhotosLoadingState !== "COMPLETED");

  const ListEmptyComponent = useCallback(() => {
    if (shouldShowNoPhotosMessage) {
      return <NoPhotosMessage />;
    }
    
    if (shouldShowLoadingSkeletons) {
      return (
        <EmptyGalleryList
          itemSize={singleImageSize}
          numberOfColumns={numberOfColumns}
          numberOfItems={100}
        />
      );
    }

    return null;
  }, [shouldShowNoPhotosMessage, shouldShowLoadingSkeletons, singleImageSize, numberOfColumns]);

  // We explicitely define CellRendererComponent as well as disableAutoLayout to allow to manipulate with z-index of list items
  return (
    <>
      <ImagesGalleryContainer title="Your photos">
        <FlashList
          data={displayedPhotos}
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

const ItemSeparator = () => {
  const { galleryGap } = useGalleryUISettings();
  return <View style={{ height: galleryGap }} />;
};
