import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ThemeColors, fontFamily, fontSize, radius, spacing } from '../theme/tokens';

interface WorkDaysGridProps {
  effortDays: number;
  hoursPerDay: number;
  workingDays: number;
  colors: ThemeColors;
}

const MAX_MONTH_BLOCKS = 60;

interface HourSegmentData {
  key: string;
  flex: number;
  fillRatio: number; // 0..1
}

interface DayBlockData {
  key: string;
  dayNumber: number;
  segments: HourSegmentData[];
}

interface MonthBlockData {
  key: string;
  monthNumber: number;
  fillRatio: number; // 0..1
}

export function WorkDaysGrid({
  effortDays,
  hoursPerDay,
  workingDays,
  colors,
}: WorkDaysGridProps) {
  const isMonthMode = effortDays > 30;

  const { dayBlocks, monthBlocks, totalMonths, isCapped } = useMemo(() => {
    if (isMonthMode) {
      const months = effortDays / workingDays;
      const total = Math.max(1, Math.ceil(months));
      const visible = Math.min(total, MAX_MONTH_BLOCKS);
      const blocks: MonthBlockData[] = [];

      for (let i = 0; i < visible; i += 1) {
        const remaining = months - i;
        const fillRatio = Math.max(0, Math.min(1, remaining));
        blocks.push({
          key: `month-${i}`,
          monthNumber: i + 1,
          fillRatio,
        });
      }

      return {
        dayBlocks: [] as DayBlockData[],
        monthBlocks: blocks,
        totalMonths: total,
        isCapped: total > MAX_MONTH_BLOCKS,
      };
    }

    const totalDays = Math.max(1, Math.ceil(effortDays));
    const totalEffortHours = effortDays * hoursPerDay;
    const segmentCount = Math.ceil(hoursPerDay);
    const blocks: DayBlockData[] = [];

    for (let d = 0; d < totalDays; d += 1) {
      const dayStartHour = d * hoursPerDay;
      const segments: HourSegmentData[] = [];

      for (let s = 0; s < segmentCount; s += 1) {
        const segDuration = Math.min(1, hoursPerDay - s);
        const segStart = dayStartHour + s;
        const segFillHours = Math.max(
          0,
          Math.min(segDuration, totalEffortHours - segStart)
        );
        const fillRatio = segDuration > 0 ? segFillHours / segDuration : 0;

        segments.push({
          key: `d${d}-s${s}`,
          flex: segDuration,
          fillRatio,
        });
      }

      blocks.push({
        key: `day-${d}`,
        dayNumber: d + 1,
        segments,
      });
    }

    return {
      dayBlocks: blocks,
      monthBlocks: [] as MonthBlockData[],
      totalMonths: 0,
      isCapped: false,
    };
  }, [effortDays, hoursPerDay, workingDays, isMonthMode]);

  const accessibilityLabel = isMonthMode
    ? `Visual breakdown showing about ${(effortDays / workingDays).toFixed(1)} work months`
    : `Visual breakdown showing about ${effortDays.toFixed(1)} work days across ${Math.ceil(effortDays)} day blocks`;

  return (
    <View style={styles.container} accessibilityLabel={accessibilityLabel} accessible>
      <View style={styles.headerRow}>
        <Text style={[styles.caption, { color: colors.textSecondary }]}>
          {isMonthMode
            ? `Each block is 1 work month (${workingDays} days)`
            : `Each block is 1 work day (${Number.isInteger(hoursPerDay) ? hoursPerDay : hoursPerDay.toFixed(1)} ${hoursPerDay === 1 ? 'hour' : 'hours'})`}
        </Text>
      </View>

      {isMonthMode ? (
        <View style={styles.monthsGrid}>
          {monthBlocks.map((block) => (
            <View
              key={block.key}
              style={[
                styles.monthTrack,
                { backgroundColor: colors.effortTrack },
              ]}
            >
              {block.fillRatio > 0 ? (
                <View
                  style={[
                    styles.fill,
                    {
                      backgroundColor: colors.effortFill,
                      width: `${Math.round(block.fillRatio * 1000) / 10}%`,
                    },
                  ]}
                />
              ) : null}
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.daysList}>
          {dayBlocks.map((day) => (
            <View key={day.key} style={styles.dayBlock}>
              {day.segments.map((segment) => (
                <View
                  key={segment.key}
                  style={[
                    styles.segmentTrack,
                    {
                      flex: segment.flex,
                      backgroundColor: colors.effortTrack,
                    },
                  ]}
                >
                  {segment.fillRatio > 0 ? (
                    <View
                      style={[
                        styles.fill,
                        {
                          backgroundColor: colors.effortFill,
                          width: `${Math.round(segment.fillRatio * 1000) / 10}%`,
                        },
                      ]}
                    />
                  ) : null}
                </View>
              ))}
            </View>
          ))}
        </View>
      )}

      {isCapped ? (
        <Text style={[styles.cappedNote, { color: colors.textSecondary }]}>
          Showing first {MAX_MONTH_BLOCKS} of {totalMonths} work months
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.md,
  },
  headerRow: {
    marginBottom: 12,
  },
  caption: {
    fontFamily: fontFamily.bodyRegular,
    fontSize: fontSize.helper,
    lineHeight: 20,
  },
  daysList: {
    gap: 8,
  },
  dayBlock: {
    flexDirection: 'row',
    gap: 3,
    height: 16,
    width: '100%',
  },
  segmentTrack: {
    height: '100%',
    borderRadius: radius.segment,
    overflow: 'hidden',
  },
  monthsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  monthTrack: {
    width: 36,
    height: 24,
    borderRadius: radius.block,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
  cappedNote: {
    fontFamily: fontFamily.bodyRegular,
    fontSize: fontSize.helper,
    marginTop: spacing.xs,
  },
});
