import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { ModeSwitch, SD } from '@/features/seller/ui';
import { colors, fonts } from '@/theme';

type Props = {
  firstName: string;
  level: string;
  hidden: boolean;
  onToggleHidden: () => void;
  onShop: () => void;
};

export function DashHeader({ firstName, level, hidden, onToggleHidden, onShop }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.dh, { paddingTop: insets.top + 8 }]}>
      <View style={styles.av}>
        <Text style={styles.avText}>{firstName.charAt(0)}</Text>
      </View>
      <View style={styles.who}>
        <Text style={styles.name} numberOfLines={1}>
          أهلاً يا {firstName}
        </Text>
        <View style={styles.lvl}>
          <Icon name="medal" size={13} color={SD.earn} strokeWidth={2} />
          <Text style={styles.lvlText}>{level}</Text>
        </View>
      </View>
      <ModeSwitch onShop={onShop} />
      <Pressable
        onPress={onToggleHidden}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={hidden ? 'اظهر الأرصدة' : 'اخفي الأرصدة'}
        accessibilityState={{ selected: hidden }}
        style={styles.iconbtn}>
        <Icon name="eye" size={24} color={SD.ink} strokeWidth={1.8} />
        {hidden ? <View style={styles.slash} /> : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  dh: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: SD.bg,
  },
  av: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundImage: `linear-gradient(135deg, ${colors.violet}, ${colors.magenta})`,
    boxShadow: `0 0 0 2px ${SD.bg}, 0 0 0 4px rgba(255,138,0,0.6)`,
  },
  avText: {
    fontFamily: fonts.extrabold,
    fontSize: 18,
    lineHeight: 26,
    color: '#FFFFFF',
  },
  who: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-end',
  },
  name: {
    fontFamily: fonts.extrabold,
    fontSize: 17,
    lineHeight: 24,
    color: SD.ink,
    textAlign: 'right',
  },
  lvl: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  lvlText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 16,
    color: SD.earn,
  },
  iconbtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slash: {
    position: 'absolute',
    width: 26,
    height: 2,
    borderRadius: 1,
    backgroundColor: SD.ink,
    transform: [{ rotate: '-45deg' }],
  },
});
