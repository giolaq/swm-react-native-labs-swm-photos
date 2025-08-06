import { USE_WIDE_SCREEN } from "@/config/constants";
import {
  PersistedStateStatus,
  usePersistedState,
} from "@/hooks/usePersistedState";
import {
  createContext,
  PropsWithChildren,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Dimensions } from "react-native";
import * as Screen from "../ScreenDimensionsProvider";

// Predefined available settings
const availableOffscreenDrawDistanceWindowSizes = [
  0.25, 0.5, 1, 2, 3, 5, 10,
] as const;
const availableColumnCounts = [1, 2, 3, 5, 6, 8]; // Predefined number of columns in portrait mode (height > width)
const availableGalleryGaps = [1, 2, 4, 8, 12] as const;

/**
 * Calculate column counts in both window modes based on predefined values
 * - We can obtain screen proportios by using static dimensions getter
 */
const staticWindow = Dimensions.get("window");
const availableColumnCountsScaled = availableColumnCounts.map((cnt: number) =>
  Math.floor((staticWindow.height * cnt) / staticWindow.width),
);
const availableColumnCountsLandscape =
  Screen.mode(staticWindow) === "LANDSCAPE"
    ? availableColumnCounts
    : availableColumnCountsScaled;
const availableColumnCountsPortrait =
  Screen.mode(staticWindow) === "PORTRAIT"
    ? availableColumnCounts
    : availableColumnCountsScaled;

const calculateOffscreenDrawDistanceFromWindowSize = <
  Dim extends Screen.Dimensions,
>(
  window: Dim,
  drawDistance: (typeof availableOffscreenDrawDistanceWindowSizes)[number],
) => {
  return Math.round(window.height * drawDistance);
};

export const GALLERY_UI_SETTINGS = {
  initialNumberOfColumns: availableColumnCounts[3],
  initialGalleryGap: availableGalleryGaps[0],

  initialOffscreenDrawDistanceWindowSize:
    availableOffscreenDrawDistanceWindowSizes[5],

  /**
   * These are available column counts used in the gallery lists.
   */
  availableColumnCountsPortrait,
  availableColumnCountsLandscape,

  availableGalleryGaps,

  /**
   * The value is multiplied by {@link Dimensions.get("window").height} to determine offscreen rendering area.
   * A value of 0.25 means rendering extends to 25% of screen height beyond visible area to the top and bottom.
   * A value of `1` will pre-render content one full screen height above and below the viewport.
   */
  availableOffscreenDrawDistanceWindowSizes,

  /**
   * Number of photos we want to show in the ScrollView when we compare default Image with ExpoImage.
   */
  originalPhotosInScrollViewLimit: 200,

  mipMapsEnabled: false,
};

const calculateSingleImageSize = <Dim extends Screen.Dimensions>(
  window: Dim,
  numberOfColumns: (typeof GALLERY_UI_SETTINGS.availableColumnCountsPortrait)[number],
  galleryGap: number,
) => {
  const effectiveWidth = window.width - (numberOfColumns + 1) * galleryGap;

  // Adjust width by considering gallery view side margins on both web & tv
  if (USE_WIDE_SCREEN)
    return (effectiveWidth - window.width * 0.1) / numberOfColumns;
  else return effectiveWidth / numberOfColumns;
};

const initialGalleryUISettings = {
  galleryGap: GALLERY_UI_SETTINGS.initialGalleryGap,

  numberOfColumns: GALLERY_UI_SETTINGS.initialNumberOfColumns,
  singleImageSize: calculateSingleImageSize(
    Dimensions.get("window"), // We can safely use static window dimensions here, since this is being calculated at the initialization stage only
    GALLERY_UI_SETTINGS.initialNumberOfColumns,
    GALLERY_UI_SETTINGS.initialGalleryGap,
  ),

  offscreenDrawDistanceWindowSize:
    GALLERY_UI_SETTINGS.initialOffscreenDrawDistanceWindowSize,
  listOffscreenDrawDistance: calculateOffscreenDrawDistanceFromWindowSize(
    Dimensions.get("window"), // Also here
    GALLERY_UI_SETTINGS.initialOffscreenDrawDistanceWindowSize,
  ),

  mipMapsEnabled: GALLERY_UI_SETTINGS.mipMapsEnabled,
};

type GalleryUISettingsDataType = {
  /**
   * Information about the current state of the persisted state.
   * Especially useful when waiting for the state to be restored from the disk.
   */
  stateRestorationStatus: PersistedStateStatus;
  galleryGap: (typeof GALLERY_UI_SETTINGS.availableGalleryGaps)[number];
  setGalleryGap: (
    galleryGap: (typeof GALLERY_UI_SETTINGS.availableGalleryGaps)[number],
  ) => void;

  /**
   * Derived from the {@link numberOfColumns}.
   */
  singleImageSize: number;
  numberOfColumns: (typeof GALLERY_UI_SETTINGS.availableColumnCountsPortrait)[number];
  setNumberOfColumns: (
    numberOfColumns: (typeof GALLERY_UI_SETTINGS.availableColumnCountsPortrait)[number],
  ) => void;

  /**
   * The value is multiplied by {@link Dimensions.get("window").height} to determine offscreen rendering area.
   * A value of 0.25 means rendering extends to 25% of screen height beyond visible area to the top and bottom.
   * A value of `1` will pre-render content one full screen height above and below the viewport.
   */
  offscreenDrawDistanceWindowSize: (typeof GALLERY_UI_SETTINGS.availableOffscreenDrawDistanceWindowSizes)[number];

  /**
   * Derived from the {@link offscreenDrawDistanceWindowSize}.
   * The actual offscreen draw distance calculated by multiplying {@link offscreenDrawDistanceWindowSize} by {@link Dimensions.get("window").height}.
   */
  listOffscreenDrawDistance: number;
  setOffscreenDrawDistanceWindowSize: (
    drawDistance: (typeof GALLERY_UI_SETTINGS.availableOffscreenDrawDistanceWindowSizes)[number],
  ) => void;

  mipMapsEnabled: boolean;
  setMipMapsEnabled: (mipMapsEnabled: boolean) => void;
};

const GalleryUISettingsContext = createContext<
  GalleryUISettingsDataType | undefined
>(undefined);

/**
 * Provides the gallery UI settings (e.g. number of columns, single image size).
 */
export const GalleryUISettingsProvider = ({ children }: PropsWithChildren) => {
  // Dynamic screen size
  const window = Screen.useScreenDimensions();
  const [displayMode, setDisplayMode] = useState<Screen.DisplayMode>(
    Screen.mode(window),
  );

  const [value, setValue, stateRestorationStatus] = usePersistedState<{
    numberOfColumns: (typeof GALLERY_UI_SETTINGS.availableColumnCountsPortrait)[number];
    /**
     * Derived from the {@link numberOfColumns}.
     */
    singleImageSize: number;
    galleryGap: (typeof GALLERY_UI_SETTINGS.availableGalleryGaps)[number];

    offscreenDrawDistanceWindowSize: (typeof GALLERY_UI_SETTINGS.availableOffscreenDrawDistanceWindowSizes)[number];
    /**
     * Derived from the {@link offscreenDrawDistanceWindowSize}.
     */
    listOffscreenDrawDistance: number;

    mipMapsEnabled: boolean;
  }>("galleryUISettings", initialGalleryUISettings);

  const setNumberOfColumns = useCallback(
    (
      numberOfColumns: (typeof GALLERY_UI_SETTINGS.availableColumnCountsPortrait)[number],
    ) => {
      setValue((prev) => ({
        ...prev,
        numberOfColumns,
        singleImageSize: calculateSingleImageSize(
          window,
          numberOfColumns,
          prev.galleryGap,
        ),
      }));
    },
    [window, setValue],
  );

  /**
   *  Responsivness - updates image size (and potentialy number of columns) after each change of screen size
   */
  useEffect(() => {
    const newDisplayMode = Screen.mode(window);

    // Check & update number of columns (if window mode changed)
    const prevColumnCounts =
      displayMode === "PORTRAIT"
        ? GALLERY_UI_SETTINGS.availableColumnCountsPortrait
        : GALLERY_UI_SETTINGS.availableColumnCountsLandscape;
    const nextColumnCounts =
      newDisplayMode === "PORTRAIT"
        ? GALLERY_UI_SETTINGS.availableColumnCountsPortrait
        : GALLERY_UI_SETTINGS.availableColumnCountsLandscape;
    const newNumberOfColumns =
      nextColumnCounts[prevColumnCounts.indexOf(value.numberOfColumns)];

    // This will also reload image size
    setNumberOfColumns(newNumberOfColumns);

    // Update display mode
    setDisplayMode(newDisplayMode);
  }, [
    window,
    stateRestorationStatus,
    displayMode,
    value.numberOfColumns,
    setNumberOfColumns,
    setDisplayMode,
  ]); // stateRestorationStatus added as dependency to overcome issues with asynchronous changes inside usePersistedState

  const setGalleryGap = useCallback(
    (galleryGap: (typeof GALLERY_UI_SETTINGS.availableGalleryGaps)[number]) => {
      setValue((prev) => ({
        ...prev,
        galleryGap,
        singleImageSize: calculateSingleImageSize(
          window,
          prev.numberOfColumns,
          galleryGap,
        ),
      }));
    },
    [window, setValue],
  );

  const setOffscreenDrawDistanceWindowSize = useCallback(
    (
      windowSize: (typeof GALLERY_UI_SETTINGS.availableOffscreenDrawDistanceWindowSizes)[number],
    ) => {
      setValue((prev) => ({
        ...prev,

        offscreenDrawDistanceWindowSize: windowSize,
        listOffscreenDrawDistance: calculateOffscreenDrawDistanceFromWindowSize(
          window,
          windowSize,
        ),
      }));
    },
    [window, setValue],
  );

  const setMipMapsEnabled = useCallback(
    (mipMapsEnabled: boolean) => {
      setValue((prev) => ({ ...prev, mipMapsEnabled }));
    },
    [setValue],
  );

  return (
    <GalleryUISettingsContext
      value={useMemo(
        () => ({
          ...value,
          setNumberOfColumns,
          setGalleryGap,
          setOffscreenDrawDistanceWindowSize,
          stateRestorationStatus,
          setMipMapsEnabled,
        }),
        [
          value,
          stateRestorationStatus,
          setGalleryGap,
          setNumberOfColumns,
          setOffscreenDrawDistanceWindowSize,
          setMipMapsEnabled,
        ],
      )}
    >
      {children}
    </GalleryUISettingsContext>
  );
};

export const useGalleryUISettings = (): GalleryUISettingsDataType => {
  const context = use(GalleryUISettingsContext);

  if (context === undefined) {
    throw new Error(
      "useImagesGallery must be used within an ImagesGalleryProvider",
    );
  }

  return context;
};
