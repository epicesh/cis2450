import { StyleSheet } from "react-native";

export const palette = {
  navy: "#101B2E",
  paper: "#F3F6FA",
  card: "#FFFFFF",
  border: "#DCE4EE",
  ready: "#32a852",
  action: "#1475fc",
  amber: "#FFBE41",
  muted: "#506178",
};
export const fonts = {
  light: "LatoLight",
  medium: "LatoMedium",
  bold: "LatoBold",
};
export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: palette.paper },
  content: {
    width: "100%",
    maxWidth: 740,
    alignSelf: "center",
    padding: 24,
    gap: 16,
  },
  hero: {
    padding: 28,
    backgroundColor: palette.navy,
    borderRadius: 16,
    gap: 12,
  },
  eyebrow: {
    fontFamily: fonts.bold,
    color: palette.amber,
    fontSize: 14,
    letterSpacing: 1.2,
  },
  title: { fontFamily: fonts.bold, fontSize: 46, color: "white" },
  subtitle: { fontFamily: fonts.medium, fontSize: 19, color: "#DCE4EE" },
  card: {
    padding: 24,
    gap: 16,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 16,
  },
  heading: { fontFamily: fonts.bold, color: palette.navy, fontSize: 23 },
  text: { fontFamily: fonts.medium, color: palette.muted, fontSize: 17 },
  button: {
    minHeight: 48,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
    backgroundColor: palette.navy,
  },
  buttonText: { fontFamily: fonts.bold, fontSize: 17, color: "white" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flexWrap: "wrap",
  },
  swatch: { width: 40, height: 40, borderRadius: 8 },
});
