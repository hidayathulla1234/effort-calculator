import React from 'react';
import { Text, TextStyle, StyleProp } from 'react-native';

interface RupeeTextProps {
  children: string;
  style?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

/**
 * Renders text while ensuring the Indian Rupee symbol (₹) always falls back
 * to the platform system font so it never renders as a missing glyph on Android or iOS.
 */
export function RupeeText({ children, style, accessibilityLabel }: RupeeTextProps) {
  if (!children.includes('₹')) {
    return (
      <Text style={style} accessibilityLabel={accessibilityLabel}>
        {children}
      </Text>
    );
  }

  const parts = children.split(/(₹)/g);
  return (
    <Text style={style} accessibilityLabel={accessibilityLabel}>
      {parts.map((part, index) =>
        part === '₹' ? (
          <Text key={index} style={{ fontFamily: undefined }}>
            ₹
          </Text>
        ) : (
          part
        )
      )}
    </Text>
  );
}
