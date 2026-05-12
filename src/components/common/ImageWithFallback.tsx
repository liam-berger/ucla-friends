import React, { useEffect, useState } from "react";
import { Image, ImageStyle, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import { palette } from "../../theme/palette";
import { useTheme } from "../../theme/ThemeContext";

type Props = {
  uri?: string;
  alt: string;
  style?: StyleProp<ImageStyle>;
  fallbackStyle?: StyleProp<ViewStyle>;
  fallbackLabel?: string;
};

export default function ImageWithFallback({ uri, alt, style, fallbackStyle, fallbackLabel }: Props) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [uri]);

  if (!uri || failed) {
    return (
      <View
        accessibilityLabel={alt}
        style={[
          styles.fallback,
          { backgroundColor: colors.sand },
          fallbackStyle,
          style as StyleProp<ViewStyle>
        ]}
      >
        <Text style={[styles.fallbackText, { color: colors.muted }]}>{fallbackLabel ?? "IMG"}</Text>
      </View>
    );
  }

  return <Image source={{ uri }} accessibilityLabel={alt} style={style} onError={() => setFailed(true)} />;
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: palette.sand,
    alignItems: "center",
    justifyContent: "center"
  },
  fallbackText: {
    color: palette.muted,
    fontWeight: "700",
    fontSize: 10
  }
});
