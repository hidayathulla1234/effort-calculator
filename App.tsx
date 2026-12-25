import React, { ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import {
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
} from '@expo-google-fonts/bricolage-grotesque';
import {
  DMSans_400Regular,
  DMSans_500Medium,
} from '@expo-google-fonts/dm-sans';

import {
  darkColors,
  fontFamily,
  fontSize,
  lightColors,
  radius,
  spacing,
} from './src/theme/tokens';
import {
  calculateEffort,
  formatIndianGrouping,
  RawInputs,
  sanitizeNumericString,
  validateInputs,
} from './src/utils/effortCalculator';
import { NumericField } from './src/components/NumericField';
import { WorkDaysGrid } from './src/components/WorkDaysGrid';
import { RupeeText } from './src/components/RupeeText';

SplashScreen.preventAutoHideAsync().catch(() => {
  // Ignore if splash screen is already handled by the environment
});

function EffortCalculatorScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const colors = isDark ? darkColors : lightColors;

  const [inputs, setInputs] = useState<RawInputs>({
    salary: '',
    hoursPerDay: '8',
    workingDays: '26',
    price: '',
  });

  const [touched, setTouched] = useState<Partial<Record<keyof RawInputs, boolean>>>({});

  const salaryRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const hoursRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const daysRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const priceRef = useRef<ComponentRef<typeof TextInput> | null>(null);

  const handleSalaryChange = (text: string) => {
    const formatted = formatIndianGrouping(text);
    setInputs((prev) => ({ ...prev, salary: formatted }));
  };

  const handleHoursChange = (text: string) => {
    const sanitized = sanitizeNumericString(text, true);
    setInputs((prev) => ({ ...prev, hoursPerDay: sanitized }));
  };

  const handleDaysChange = (text: string) => {
    const sanitized = sanitizeNumericString(text, false);
    setInputs((prev) => ({ ...prev, workingDays: sanitized }));
  };

  const handlePriceChange = (text: string) => {
    const formatted = formatIndianGrouping(text);
    setInputs((prev) => ({ ...prev, price: formatted }));
  };

  const markTouched = (field: keyof RawInputs) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleClearPrice = () => {
    setInputs((prev) => ({ ...prev, price: '' }));
    setTouched((prev) => ({ ...prev, price: false }));
    priceRef.current?.focus();
  };

  const { errors, parsed } = useMemo(
    () => validateInputs(inputs, touched),
    [inputs, touched]
  );

  const result = useMemo(
    () => (parsed ? calculateEffort(parsed) : null),
    [parsed]
  );

  const supportingLine = result
    ? result.supportingMonthsText
      ? `${result.supportingDaysText} (${result.supportingMonthsText}), and ${result.supportingHourlyText}`
      : `${result.supportingDaysText}, and ${result.supportingHourlyText}`
    : '';

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
          >
            {/* App name */}
            <View style={styles.header}>
              <Text
                style={[styles.appTitle, { color: colors.textPrimary }]}
                accessibilityRole="header"
              >
                Effort Calculator
              </Text>
            </View>

            {/* Inputs */}
            <View style={styles.form}>
              <NumericField
                label="Monthly salary"
                value={inputs.salary}
                onChangeText={handleSalaryChange}
                onBlur={() => markTouched('salary')}
                placeholder="30,000"
                prefix="₹"
                error={errors.salary}
                keyboardType="number-pad"
                accessibilityLabel="Monthly salary in rupees"
                accessibilityHint="Enter your monthly take-home or gross salary"
                colors={colors}
                inputRef={salaryRef}
                returnKeyType="next"
                onSubmitEditing={() => hoursRef.current?.focus()}
                testID="input-salary"
              />

              <View style={styles.row}>
                <View style={styles.halfField}>
                  <NumericField
                    label="Hours per day"
                    value={inputs.hoursPerDay}
                    onChangeText={handleHoursChange}
                    onBlur={() => markTouched('hoursPerDay')}
                    placeholder="8"
                    error={errors.hoursPerDay}
                    keyboardType="decimal-pad"
                    accessibilityLabel="Working hours per day"
                    accessibilityHint="Enter a number from 1 to 24. Decimals are allowed."
                    colors={colors}
                    inputRef={hoursRef}
                    returnKeyType="next"
                    onSubmitEditing={() => daysRef.current?.focus()}
                    testID="input-hours"
                  />
                </View>

                <View style={styles.halfField}>
                  <NumericField
                    label="Days per month"
                    value={inputs.workingDays}
                    onChangeText={handleDaysChange}
                    onBlur={() => markTouched('workingDays')}
                    placeholder="26"
                    error={errors.workingDays}
                    keyboardType="number-pad"
                    accessibilityLabel="Working days per month"
                    accessibilityHint="Enter a whole number from 1 to 31"
                    colors={colors}
                    inputRef={daysRef}
                    returnKeyType="next"
                    onSubmitEditing={() => priceRef.current?.focus()}
                    testID="input-days"
                  />
                </View>
              </View>

              <View>
                <NumericField
                  label="Product price"
                  value={inputs.price}
                  onChangeText={handlePriceChange}
                  onBlur={() => markTouched('price')}
                  placeholder="5,000"
                  prefix="₹"
                  error={errors.price}
                  keyboardType="number-pad"
                  accessibilityLabel="Product price in rupees"
                  accessibilityHint="Enter the price of what you are considering buying"
                  colors={colors}
                  inputRef={priceRef}
                  returnKeyType="done"
                  onSubmitEditing={Keyboard.dismiss}
                  testID="input-price"
                />

                {inputs.price.length > 0 ? (
                  <Pressable
                    onPress={handleClearPrice}
                    accessibilityRole="button"
                    accessibilityLabel="Clear price"
                    accessibilityHint="Clears the product price while keeping your salary details"
                    hitSlop={{ top: 4, bottom: 4, left: 8, right: 8 }}
                    style={({ pressed }) => [
                      styles.clearButton,
                      { opacity: pressed ? 0.65 : 1 },
                    ]}
                    testID="button-clear-price"
                  >
                    <Text
                      style={[
                        styles.clearButtonText,
                        { color: colors.buttonTextOnSurface },
                      ]}
                    >
                      Clear price
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </View>

            {/* Result panel */}
            <View
              style={[
                styles.resultPanel,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
              accessibilityLiveRegion="polite"
              testID="result-panel"
            >
              {result && parsed ? (
                <View>
                  <Text
                    style={[styles.hero, { color: colors.textPrimary }]}
                    testID="result-hero"
                  >
                    {result.heroText}
                  </Text>

                  <Text
                    style={[styles.sentence, { color: colors.textPrimary }]}
                    testID="result-sentence"
                  >
                    {result.sentenceText}
                  </Text>

                  <RupeeText
                    style={[styles.supporting, { color: colors.textSecondary }]}
                  >
                    {supportingLine}
                  </RupeeText>

                  <WorkDaysGrid
                    effortDays={result.effortDays}
                    hoursPerDay={parsed.hoursPerDay}
                    workingDays={parsed.workingDays}
                    colors={colors}
                  />
                </View>
              ) : (
                <Text
                  style={[styles.emptyState, { color: colors.textSecondary }]}
                  testID="result-empty"
                >
                  Enter your salary and a price to see the work behind it.
                </Text>
              )}
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    DMSans_400Regular,
    DMSans_500Medium,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <EffortCalculatorScreen />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  header: {
    marginBottom: spacing.md,
  },
  appTitle: {
    fontFamily: fontFamily.displayBold,
    fontSize: fontSize.title,
    lineHeight: 32,
  },
  form: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  halfField: {
    flex: 1,
  },
  clearButton: {
    minHeight: 48,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    paddingRight: spacing.sm,
    marginTop: 4,
  },
  clearButtonText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.helper,
    lineHeight: 20,
  },
  resultPanel: {
    marginTop: spacing.md,
    borderRadius: radius.panel,
    borderWidth: 1,
    padding: spacing.md,
  },
  hero: {
    fontFamily: fontFamily.displayBold,
    fontSize: fontSize.hero,
    lineHeight: 56,
    fontVariant: ['tabular-nums'],
    marginBottom: spacing.xs,
  },
  sentence: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.body,
    lineHeight: 24,
    marginBottom: spacing.xs,
  },
  supporting: {
    fontFamily: fontFamily.bodyRegular,
    fontSize: fontSize.helper,
    lineHeight: 22,
    fontVariant: ['tabular-nums'],
  },
  emptyState: {
    fontFamily: fontFamily.bodyRegular,
    fontSize: fontSize.body,
    lineHeight: 24,
  },
});
