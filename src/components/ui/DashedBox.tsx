import { type ReactNode, useState } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

type Props = {
  color: string;
  radius: number;
  strokeWidth?: number;
  dash?: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** iOS (Fabric) draws `borderStyle: 'dashed'` as solid, so the dashed outline is drawn with SVG. */
export function DashedBox({ color, radius, strokeWidth = 1.5, dash = '5 4', style, children }: Props) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const inset = strokeWidth / 2;

  return (
    <View style={style} onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {size.w > 0 ? (
        <Svg width={size.w} height={size.h} style={StyleSheet.absoluteFill} pointerEvents="none">
          <Rect
            x={inset}
            y={inset}
            width={size.w - strokeWidth}
            height={size.h - strokeWidth}
            rx={Math.max(radius - inset, 0)}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={dash}
          />
        </Svg>
      ) : null}
      {children}
    </View>
  );
}
