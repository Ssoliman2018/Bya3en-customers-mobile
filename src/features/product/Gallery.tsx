import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Modal,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { colors, fonts } from '@/theme';

import type { ProductPhoto } from './api';

export const GALLERY_HEIGHT = 390;

type Props = {
  photos: ProductPhoto[];
  /** Changing the colour resets the gallery to the first photo. */
  resetKey: string;
};

/** `.d-gal` + `.thumbs` — paged photos, counter, zoom, and the fullscreen viewer. */
export function Gallery({ photos, resetKey }: Props) {
  const { width } = useWindowDimensions();
  const list = useRef<FlatList<ProductPhoto>>(null);
  const thumbs = useRef<FlatList<ProductPhoto>>(null);
  const [index, setIndex] = useState(0);
  const [viewer, setViewer] = useState<number | null>(null);
  const [lastKey, setLastKey] = useState(resetKey);
  const single = photos.length <= 1;

  if (resetKey !== lastKey) {
    setLastKey(resetKey);
    setIndex(0);
  }

  useEffect(() => {
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [resetKey]);

  useEffect(() => {
    if (photos.length)
      thumbs.current?.scrollToIndex({
        index,
        viewPosition: 0.5,
        animated: true,
      });
  }, [index, photos.length]);

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  const goTo = (i: number) => {
    setIndex(i);
    list.current?.scrollToIndex({ index: i, animated: true });
  };

  return (
    <>
      <View style={styles.gal}>
        <FlatList
          ref={list}
          data={photos}
          horizontal
          inverted
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(p) => p.url}
          getItemLayout={(_, i) => ({
            length: width,
            offset: width * i,
            index: i,
          })}
          onMomentumScrollEnd={onScrollEnd}
          renderItem={({ item, index: i }) => (
            <Pressable onPress={() => setViewer(i)} accessibilityLabel={item.altAr ?? 'صورة المنتج'}>
              <Image
                source={{ uri: item.url }}
                style={{ width, height: GALLERY_HEIGHT }}
                contentFit="cover"
                transition={150}
              />
            </Pressable>
          )}
        />
        {photos.length ? (
          <Text style={[styles.count, single && styles.overlapped]}>
            {index + 1} / {photos.length}
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          onPress={() => setViewer(index)}
          style={({ pressed }) => [styles.zoom, single && styles.overlapped, pressed && styles.pressed]}>
          <Icon name="zoom" size={14} color={colors.ink} />
          <Text style={styles.zoomText}>تكبير</Text>
        </Pressable>
      </View>

      {!single ? (
        <FlatList
          ref={thumbs}
          data={photos}
          horizontal
          inverted
          showsHorizontalScrollIndicator={false}
          keyExtractor={(p) => p.url}
          style={styles.thumbsBar}
          contentContainerStyle={styles.thumbs}
          getItemLayout={(_, i) => ({
            length: 66,
            offset: 16 + 66 * i,
            index: i,
          })}
          onScrollToIndexFailed={() => undefined}
          renderItem={({ item, index: i }) => (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: i === index }}
              accessibilityLabel={item.altAr ?? `صورة ${i + 1}`}
              onPress={() => goTo(i)}
              style={[styles.thumb, i === index && styles.thumbOn]}>
              <Image source={{ uri: item.url }} style={StyleSheet.absoluteFill} contentFit="cover" />
            </Pressable>
          )}
        />
      ) : null}

      <PhotoViewer
        photos={photos}
        start={viewer}
        onClose={(i) => {
          setViewer(null);
          if (i !== index) goTo(i);
        }}
      />
    </>
  );
}

function PhotoViewer({
  photos,
  start,
  onClose,
}: {
  photos: ProductPhoto[];
  start: number | null;
  onClose: (index: number) => void;
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const list = useRef<FlatList<ProductPhoto>>(null);
  const [index, setIndex] = useState(start ?? 0);
  const [lastStart, setLastStart] = useState(start);

  if (start !== lastStart) {
    setLastStart(start);
    if (start != null) setIndex(start);
  }

  const goTo = (i: number) => {
    setIndex(i);
    list.current?.scrollToIndex({ index: i, animated: true });
  };

  const stageHeight = height - insets.top - insets.bottom - 56 - 92;

  return (
    <Modal visible={start != null} animationType="fade" onRequestClose={() => onClose(index)} statusBarTranslucent>
      <View style={[styles.viewer, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.vh}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="اقفل"
            hitSlop={8}
            onPress={() => onClose(index)}
            style={styles.vbtn}>
            <Icon name="x" size={22} color="#FFFFFF" />
          </Pressable>
          <Text style={styles.vcount}>
            {index + 1} / {photos.length}
          </Text>
          <View style={styles.vbtn} />
        </View>

        <FlatList
          ref={list}
          data={photos}
          horizontal
          inverted
          pagingEnabled
          initialScrollIndex={start ?? 0}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(p) => p.url}
          getItemLayout={(_, i) => ({
            length: width,
            offset: width * i,
            index: i,
          })}
          onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => (
            <ScrollView
              style={{ width, height: stageHeight }}
              contentContainerStyle={styles.stage}
              maximumZoomScale={3}
              minimumZoomScale={1}
              centerContent
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}>
              <Image source={{ uri: item.url }} style={{ width, height: width }} contentFit="contain" />
            </ScrollView>
          )}
        />

        <Text style={styles.hint}>قرّب بصباعين عشان تكبّر الصورة · صورة تجريبية</Text>
        <View style={styles.vt}>
          {photos.map((p, i) => (
            <Pressable
              key={p.url}
              accessibilityRole="tab"
              accessibilityState={{ selected: i === index }}
              onPress={() => goTo(i)}
              style={[styles.vthumb, i === index && styles.vthumbOn]}>
              <Image source={{ uri: p.url }} style={StyleSheet.absoluteFill} contentFit="cover" />
            </Pressable>
          ))}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  gal: {
    height: GALLERY_HEIGHT,
    backgroundColor: colors.surface300,
  },
  overlapped: {
    bottom: 36,
  },
  count: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: 'rgba(11,15,46,0.7)',
    color: '#FFFFFF',
    fontFamily: fonts.latinSemibold,
    fontSize: 11,
    lineHeight: 18,
  },
  zoom: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    minHeight: 34,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.92)',
    boxShadow: '0 2px 6px rgba(11,15,46,0.15)',
  },
  zoomText: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.ink,
  },
  pressed: {
    opacity: 0.85,
  },
  thumbsBar: {
    flexGrow: 0,
    backgroundColor: colors.surface200,
  },
  thumbs: {
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 38,
  },
  thumb: {
    width: 58,
    height: 58,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    opacity: 0.75,
  },
  thumbOn: {
    borderColor: colors.violet,
    opacity: 1,
  },
  viewer: {
    flex: 1,
    backgroundColor: '#05061A',
  },
  vh: {
    height: 56,
    paddingHorizontal: 12,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  vbtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  vcount: {
    fontFamily: fonts.latinSemibold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  stage: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    paddingVertical: 8,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: '#A7AACB',
    textAlign: 'center',
  },
  vt: {
    flexDirection: 'row-reverse',
    justifyContent: 'center',
    gap: 8,
    paddingBottom: 12,
  },
  vthumb: {
    width: 52,
    height: 52,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    opacity: 0.6,
  },
  vthumbOn: {
    borderColor: colors.violet,
    opacity: 1,
  },
});
