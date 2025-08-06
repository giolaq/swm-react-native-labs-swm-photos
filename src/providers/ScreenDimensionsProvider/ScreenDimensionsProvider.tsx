import { createContext, PropsWithChildren, useContext } from "react";
import { useWindowDimensions } from "react-native";
import { Dimensions } from "./dimensions";

// Global context
const ScreenDimensionsContext = createContext<Dimensions | undefined>(
  undefined,
);

/**
 * Screen dimensions provider.
 *
 * Each `useWindowDimensions` hook call registers a separate listener.
 * Ideally, we want only one instance (singleton) to avoid multiple listeners.
 * This pattern uses a single, global instance of `useWindowDimensions`,
 * reducing unnecessary re-renders.
 */
export const ScreenDimensionsProvider = ({ children }: PropsWithChildren) => {
  // This is a recommended (and responsive) way to obtain screen dimensions siześ
  const window = useWindowDimensions();

  return (
    <ScreenDimensionsContext.Provider
      value={{ width: window.width, height: window.height }}
    >
      {children}
    </ScreenDimensionsContext.Provider>
  );
};

// Create a hook for more straightforward usage of context provider
export const useScreenDimensions = () => {
  const context = useContext(ScreenDimensionsContext);

  if (!context)
    throw new Error(
      "useWindowDimensions must be used within WindowDimensionsProvider",
    );

  return context;
};
