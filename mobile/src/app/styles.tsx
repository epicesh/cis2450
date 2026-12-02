import {
  BellRing,
  Check,
  GitFork,
  Pause,
  Play,
  SkipForward,
  Sparkle,
  TriangleAlert,
  Users,
} from "lucide-react-native";
import { ScrollView, View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { styles, fonts, palette } from "../theme";

const colors = [
  ["Go green · main action", palette.go],
  ["Glow tape · marks now", palette.tape],
  ["Ready", palette.ready],
  ["Ready tint", palette.readyTint],
  ["Standby", palette.standby],
  ["Standby tint", palette.standbyTint],
  ["Stop", palette.stop],
  ["Stop tint", palette.stopTint],
  ["Booth", palette.booth],
  ["Ink", palette.ink],
  ["Muted", palette.muted],
  ["Line", palette.line],
  ["Paper", palette.paper],
  ["White", palette.white],
  ["Link · text links only", palette.link],
] as const;

const type = [
  ["Door slam", fonts.bold, 48, "Cue name · Inter Bold 48"],
  ["Act 2 · Scene 4", fonts.bold, 28, "Title · Inter Bold 28"],
  ["Crew check-in", fonts.semibold, 17, "Header · Inter Semibold 17"],
  ["Waiting for: actor exits", fonts.regular, 15, "Body · Inter Regular 15"],
  ["READY", fonts.medium, 12, "Chip · Inter Medium 12"],
  ["SQ 7 · LX 12", fonts.mono, 13, "Cue code · IBM Plex Mono Bold 13"],
  ["Stagehand", fonts.playbill, 40, "Playbill · Libre Baskerville Regular"],
] as const;

const icons = [
  [Play, "Send GO"],
  [Pause, "Hold"],
  [Check, "Ready"],
  [SkipForward, "Skip cue"],
  [TriangleAlert, "Blocked / needs review"],
  [BellRing, "Crew alert"],
  [GitFork, "Dependencies"],
  [Users, "Crew readiness"],
  [Sparkle, "Logo mark"],
] as const;

const pills = [
  ["READY", palette.ready, palette.readyTint],
  ["STANDBY", palette.standby, palette.standbyTint],
  ["NO TAP", palette.stop, palette.stopTint],
] as const;

export default function StyleGuide() {
  return (
    <SafeAreaView edges={["left", "right", "bottom"]} style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.heading}>
            Colors
          </Text>
          {colors.map(([label, color]) => (
            <View key={label} style={styles.row}>
              <View style={[styles.swatch, { backgroundColor: color }]} />
              <Text style={styles.text}>
                {label} · {color}
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.heading}>
            Typography
          </Text>
          {type.map(([sample, fontFamily, fontSize, label]) => (
            <View key={label}>
              <Text style={{ fontFamily, fontSize, color: palette.ink }}>
                {sample}
              </Text>
              <Text style={styles.text}>{label}</Text>
            </View>
          ))}
        </View>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.heading}>
            Lucide icons
          </Text>
          {icons.map(([Icon, label]) => (
            <View key={label} style={styles.row}>
              <Icon size={20} strokeWidth={2} color={palette.ink} />
              <Text style={styles.text}>{label}</Text>
            </View>
          ))}
        </View>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.heading}>
            Buttons and status
          </Text>
          <View style={styles.button}>
            <Play size={20} color={palette.white} />
            <Text style={styles.buttonText}>Send GO</Text>
          </View>
          <View style={styles.secondaryButton}>
            <Pause size={20} color={palette.ink} />
            <Text style={styles.secondaryText}>Hold</Text>
          </View>
          <View style={styles.riskyButton}>
            <SkipForward size={20} color={palette.stop} />
            <Text style={styles.riskyText}>Skip cue</Text>
          </View>
          <View style={styles.row}>
            {pills.map(([label, text, tint]) => (
              <View key={label} style={[styles.pill, { backgroundColor: tint }]}>
                <Text style={[styles.pillText, { color: text }]}>{label}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
