import { Link } from "expo-router";
import { useState } from "react";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { styles } from "../theme";

export default function Home() {
  const [error, setError] = useState(false);
  return (
    <SafeAreaView edges={["left", "right", "bottom"]} style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>STAGEHAND / SHOW CONTROL</Text>
          <Text accessibilityRole="header" style={styles.title}>
            Hello World
          </Text>
          <Text style={styles.subtitle}>
            Romeo &amp; Juliet · Act 2, Scene 4
          </Text>
        </View>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.heading}>
            Rehearsal call sheet
          </Text>
          <Text style={styles.text}>
            Bob on lights. Tom on sound. Maya on deck.
          </Text>
          <Pressable
            accessibilityRole="link"
            style={styles.button}
            onPress={() =>
              Linking.openURL("https://cis2450.vercel.app").catch(() =>
                setError(true),
              )
            }
          >
            <Text style={styles.buttonText}>
              Open live rehearsal in browser
            </Text>
          </Pressable>
          {error && (
            <Text style={styles.text}>
              Open cis2450.vercel.app in Safari to join the rehearsal.
            </Text>
          )}
        </View>
        <Link href="/styles" asChild>
          <Pressable accessibilityRole="button" style={styles.secondaryButton}>
            <Text style={styles.secondaryText}>View style guide</Text>
          </Pressable>
        </Link>
      </ScrollView>
    </SafeAreaView>
  );
}
