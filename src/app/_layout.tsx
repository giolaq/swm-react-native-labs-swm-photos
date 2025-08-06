import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

import { LAUNCH_GALLERY_ON_START } from "@/config/constants";
import { CachedPhotosProvider } from "@/providers/CachedPhotosProvider";
import { GalleryUISettingsProvider } from "@/providers/GalleryUISettingsProvider";
import { MediaLibraryPhotosProvider } from "@/providers/MediaLibraryPhotosProvider";
import { ScreenDimensionsProvider } from "@/providers/ScreenDimensionsProvider";
import "@/utils/logger";

SplashScreen.preventAutoHideAsync();

SplashScreen.setOptions({
  duration: 200,
  fade: true,
});

export default function RootLayout() {
  // Hide the splash screen after 200ms
  useEffect(() => {
    const timeout = setTimeout(() => {
      SplashScreen.hideAsync();
    }, 200);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <ScreenDimensionsProvider>
      <GalleryUISettingsProvider>
        <MediaLibraryPhotosProvider>
          <CachedPhotosProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                animation: LAUNCH_GALLERY_ON_START ? "none" : "default",
                animationDuration: LAUNCH_GALLERY_ON_START ? 0 : 500,
              }}
            />
          </CachedPhotosProvider>
        </MediaLibraryPhotosProvider>
      </GalleryUISettingsProvider>
    </ScreenDimensionsProvider>
  );
}
