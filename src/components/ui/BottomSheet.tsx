import { type ReactNode, useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/theme';

type Props = {
  visible: boolean;
  onClose: () => void;
  title: string;
  headerAction?: { label: string; onPress: () => void };
  footer?: ReactNode;
  /** Seller (dark) palette. */
  dark?: boolean;
  children: ReactNode;
};

const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

/** `.scrim` + `.sheet` — slides up from the bottom, max 82% of the screen. */
export function BottomSheet({ visible, onClose, title, headerAction, footer, dark, children }: Props) {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const progress = useSharedValue(0);

  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (visible) {
      progress.value = withTiming(1, { duration: 280, easing: EASE });
    } else if (mounted) {
      progress.value = withTiming(0, { duration: 220, easing: EASE }, (done) => {
        if (done) runOnJS(setMounted)(false);
      });
    }
  }, [visible, mounted, progress]);

  const scrim = useAnimatedStyle(() => ({ opacity: progress.value }));
  const sheet = useAnimatedStyle(() => ({
    transform: [{ translateY: `${(1 - progress.value) * 105}%` }],
  }));

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      {/* Sheets with a text field (payout account, profile) rise above the keyboard. */}
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrim]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="إغلاق" />
        </Animated.View>
        <Animated.View
          style={[styles.sheet, dark && styles.sheetDark, { paddingBottom: Math.max(insets.bottom, 24) }, sheet]}>
          <View style={[styles.grab, dark && styles.grabDark]} />
          <View style={styles.head}>
            <Text style={[styles.title, dark && styles.titleDark]} accessibilityRole="header">
              {title}
            </Text>
            {headerAction ? (
              <Pressable onPress={headerAction.onPress} hitSlop={8} accessibilityRole="button">
                <Text style={[styles.action, dark && styles.actionDark]}>{headerAction.label}</Text>
              </Pressable>
            ) : null}
          </View>
          <View style={styles.body}>{children}</View>
          {footer ? <View style={styles.foot}>{footer}</View> : null}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  scrim: {
    backgroundColor: 'rgba(11,15,46,0.45)',
  },
  sheet: {
    maxHeight: '82%',
    paddingTop: 8,
    paddingHorizontal: 16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: colors.surface200,
  },
  grab: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 4,
    marginTop: 4,
    marginBottom: 12,
    backgroundColor: colors.surface300,
  },
  head: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 26,
    color: colors.ink,
    writingDirection: 'rtl',
  },
  action: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 20,
    color: colors.accentText,
  },
  sheetDark: {
    backgroundColor: '#151A45',
  },
  grabDark: {
    backgroundColor: '#1F2557',
  },
  titleDark: {
    color: '#F4F2FF',
  },
  actionDark: {
    color: '#C09BFF',
  },
  body: {
    flexShrink: 1,
  },
  foot: {
    flexDirection: 'row-reverse',
    gap: 10,
    paddingTop: 12,
  },
});
