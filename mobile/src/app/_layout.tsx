import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import { IBMPlexMono_700Bold } from "@expo-google-fonts/ibm-plex-mono";
import { LibreBaskerville_400Regular } from "@expo-google-fonts/libre-baskerville";
import { ActivityIndicator, Text } from "react-native";
import { fonts, palette } from "../theme";

export default function Layout() {
  const [loaded, error] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    IBMPlexMono_700Bold,
    LibreBaskerville_400Regular,
  });
  if (error) return <Text>Stagehand could not load its fonts.</Text>;
  if (!loaded)
    return <ActivityIndicator accessibilityLabel="Opening Stagehand" />;
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: palette.booth },
        headerTintColor: palette.white,
        headerTitleStyle: { fontFamily: fonts.bold },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Stagehand" }} />
      <Stack.Screen name="styles" options={{ title: "Style guide" }} />
    </Stack>
  );
}
