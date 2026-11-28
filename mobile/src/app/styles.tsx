import FontAwesome from "@expo/vector-icons/FontAwesome";
import { ScrollView, View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { styles, fonts, palette } from "../theme";

export default function StyleGuide() {
  return (
    <SafeAreaView edges={["left", "right", "bottom"]} style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.heading}>
            Cue colors
          </Text>
          {Object.entries({ Ready: palette.ready, Action: palette.action }).map(
            ([label, color]) => (
              <View key={label} style={styles.row}>
                <View style={[styles.swatch, { backgroundColor: color }]} />
                <Text style={styles.text}>
                  {label} · {color}
                </Text>
              </View>
            ),
          )}
        </View>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.heading}>
            Lato typography
          </Text>
          {Object.entries(fonts).map(([weight, fontFamily]) => (
            <Text
              key={weight}
              style={{ fontFamily, fontSize: 22, color: palette.navy }}
            >
              Lato {weight} · Stand by for blackout
            </Text>
          ))}
        </View>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.heading}>
            FontAwesome cue icons
          </Text>
          {(
            [
              ["pause", "Hold"],
              ["play", "Go"],
              ["check", "Ready"],
            ] as const
          ).map(([icon, label]) => (
            <View key={icon} style={styles.row}>
              <FontAwesome name={icon} size={22} color={palette.navy} />
              <Text style={styles.text}>{label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
