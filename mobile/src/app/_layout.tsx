import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { ActivityIndicator, Text } from "react-native";
import { palette } from "../theme";

export default function Layout() {
  const [loaded, error] = useFonts({
    LatoLight: require("../../assets/fonts/Lato-Light.ttf"),
    LatoMedium: require("../../assets/fonts/Lato-Medium.ttf"),
    LatoBold: require("../../assets/fonts/Lato-Bold.ttf"),
    ...FontAwesome.font,
  });
  if (error) return <Text>Stagehand could not load its bundled fonts.</Text>;
  if (!loaded)
    return <ActivityIndicator accessibilityLabel="Opening Stagehand" />;
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: palette.navy },
        headerTintColor: "white",
        headerTitleStyle: { fontFamily: "LatoBold" },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Stagehand" }} />
      <Stack.Screen name="styles" options={{ title: "Style guide" }} />
    </Stack>
  );
}
