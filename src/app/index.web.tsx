import { Button } from "@/components/Button";
import { EmptyGalleryList } from "@/components/EmptyGalleryList";
import { ImagesGalleryContainer } from "@/components/ImagesGalleryContainer";
import { Logo } from "@/components/Logo";
import { ExpoImageComponent } from "@/components/image/ExpoImageComponent";
import { colors } from "@/config/colors";
import { LAUNCH_GALLERY_ON_START } from "@/config/constants";
import { scaledPixels } from "@/hooks/useScale";
import { useGalleryUISettings } from "@/providers/GalleryUISettingsProvider";
import { useMediaLibraryPhotos } from "@/providers/MediaLibraryPhotosProvider/MediaLibraryPhotosProvider.web";
import { useScreenDimensions } from "@/providers/ScreenDimensionsProvider";
import { FlashList } from "@shopify/flash-list";
import * as SplashScreen from "expo-splash-screen";
import React, { useCallback, useRef } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PhotosGalleryLayout() {
  const window = useScreenDimensions();

  // Reference to access the input object
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    api,
    mediaLibraryPhotos,
    mediaLibraryLoadingState,
    photosDirectory,
    changePhotosDirectory,
  } = useMediaLibraryPhotos();

  // Gallery settings
  const {
    numberOfColumns,
    singleImageSize,
    listOffscreenDrawDistance,
    galleryGap,
  } = useGalleryUISettings();

  const handleDirectorySelect = () => {
    // Use File System Access API as a default, unless we are sure it's not available
    if (api === "filesystem" && "showDirectoryPicker" in window)
      handleFilesystemDirectorySelect();
    else handleWebkitDirectorySelect();
  };

  // Opens directory picker window
  const handleFilesystemDirectorySelect = async () => {
    try {
      // Request directory access
      // @ts-ignore
      const dirHandle = await window.showDirectoryPicker({ mode: "read" });

      changePhotosDirectory(dirHandle, "filesystem");
    } catch (err: any) {
      // User cancelled the picker
      if (err.name === "AbortError") return;

      logger.filesystem.error("Error selecting folder:", err);

      // Check if it's the iframe error and suggest fallback
      if (err.message.includes("Cross origin sub frames")) {
        logger.filesystem.info(
          "File System API is not available in this environment. The app will use the fallback file selection method.",
        );
        handleWebkitDirectorySelect();
      }
    }
  };

  // Redirects to the input webkit element
  const handleWebkitDirectorySelect = () => {
    inputRef.current?.click();
  };

  const handleLoad = useCallback(() => {
    if (LAUNCH_GALLERY_ON_START) {
      setTimeout(() => {
        SplashScreen.hideAsync();
      }, 100);
    }
  }, []);

  // Render list items
  const renderItem = useCallback(
    ({
      item,
      index,
    }: {
      item: (typeof mediaLibraryPhotos)[number];
      index: number;
    }) => <ExpoImageComponent uri={item.uri} itemSize={singleImageSize} />,
    [singleImageSize],
  );

  // Bind keys to list items
  const keyExtractor = useCallback(
    (item: (typeof mediaLibraryPhotos)[number]) => item.uri,
    [],
  );

  // Allow user to specify the image directory
  if (photosDirectory == null) {
    return (
      <>
        <SelectDirectoryScreen onButtonPress={handleDirectorySelect} />
        <input
          type="file"
          // @ts-ignore
          webkitdirectory=""
          multiple
          accept="image/*"
          ref={inputRef}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            changePhotosDirectory(e.target.files, "webkit")
          }
          style={{ display: "none" }}
        />
      </>
    );
  }

  if (mediaLibraryLoadingState === "LOADING") return <LoadingScreen />;

  // We explicitely define CellRendererComponent as well as disableAutoLayout to allow to manipulate with z-index of list items
  return (
    <ImagesGalleryContainer title="Your photos">
      <FlashList
        data={mediaLibraryPhotos}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        numColumns={numberOfColumns}
        estimatedItemSize={singleImageSize}
        contentContainerStyle={{
          paddingLeft: galleryGap + window.width * 0.05,
          paddingRight: window.width * 0.05,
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
  );
}

const SelectDirectoryScreen = ({
  onButtonPress,
}: {
  onButtonPress: () => void;
}) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Logo />
        <Button onPress={onButtonPress}>Select images directory</Button>
      </View>
    </SafeAreaView>
  );
};

const LoadingScreen = () => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.blue} />
    </View>
  );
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

const ItemSeparator = () => {
  const { galleryGap } = useGalleryUISettings();
  return <View style={{ height: galleryGap }} />;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  content: {
    alignItems: "center",
    rowGap: scaledPixels(30),
  },
});
