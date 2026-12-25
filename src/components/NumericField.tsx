import React, { ComponentRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardTypeOptions,
  Pressable,
  Platform,
} from 'react-native';
import { ThemeColors, fontFamily, fontSize, radius, spacing } from '../theme/tokens';

interface NumericFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur?: () => void;
  placeholder: string;
  prefix?: string;
  error?: string;
  helperText?: string;
  keyboardType?: KeyboardTypeOptions;
  accessibilityLabel: string;
  accessibilityHint?: string;
  colors: ThemeColors;
  inputRef?: React.RefObject<ComponentRef<typeof TextInput> | null>;
  returnKeyType?: 'done' | 'next';
  onSubmitEditing?: () => void;
  testID?: string;
}

export function NumericField({
  label,
  value,
  onChangeText,
  onBlur,
  placeholder,
  prefix,
  error,
  helperText,
  keyboardType = 'number-pad',
  accessibilityLabel,
  accessibilityHint,
  colors,
  inputRef,
  returnKeyType = 'done',
  onSubmitEditing,
  testID,
}: NumericFieldProps) {
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? colors.error
    : focused
      ? colors.primary
      : colors.border;

  const borderWidth = focused ? 2 : 1;

  const handleContainerPress = () => {
    inputRef?.current?.focus();
  };

  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.label,
          { color: colors.textPrimary },
        ]}
      >
        {label}
      </Text>

      <Pressable
        onPress={handleContainerPress}
        style={[
          styles.inputWrapper,
          {
            backgroundColor: colors.surface,
            borderColor,
            borderWidth,
            // Compensate padding so layout doesn't shift when border goes 1px -> 2px
            paddingHorizontal: focused ? 15 : 16,
          },
        ]}
        accessible={false}
      >
        {prefix ? (
          <Text
            style={[
              styles.prefix,
              { color: value ? colors.textPrimary : colors.textSecondary },
            ]}
            importantForAccessibility="no"
          >
            {prefix}
          </Text>
        ) : null}

        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          keyboardType={keyboardType}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={accessibilityHint}
          testID={testID}
          style={[
            styles.input,
            {
              color: colors.textPrimary,
            },
          ]}
        />
      </Pressable>

      {error ? (
        <Text
          style={[styles.message, { color: colors.error }]}
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      ) : helperText ? (
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.helper,
    lineHeight: 20,
    marginBottom: spacing.xs,
  },
  inputWrapper: {
    minHeight: 56,
    borderRadius: radius.input,
    flexDirection: 'row',
    alignItems: 'center',
  },
  prefix: {
    // Intentionally use system font so ₹ always renders reliably
    fontSize: fontSize.body,
    fontWeight: '600',
    marginRight: 6,
  },
  input: {
    flex: 1,
    minHeight: 52,
    fontFamily: fontFamily.displaySemiBold,
    fontSize: fontSize.body,
    fontVariant: ['tabular-nums'],
    paddingVertical: 12,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
  },
  message: {
    fontFamily: fontFamily.bodyRegular,
    fontSize: fontSize.helper,
    lineHeight: 20,
    marginTop: 6,
  },
});
