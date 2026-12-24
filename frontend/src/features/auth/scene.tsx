import { createContext, type ReactNode, use, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import Animated, { type CSSAnimationKeyframes, cubicBezier, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';

import { Logo, LogoWatermark, Petal } from '@/components/brand/logo';
import { colors } from '@/theme';

import { type AuthLayout, authLayout, awningStripes } from './layout';

const LayoutContext = createContext<AuthLayout | null>(null);

/** Số đo của màn đăng nhập đang hiện, để ô nhập và nút co giãn theo. */
export function useAuthLayout() {
  const value = use(LayoutContext);
  if (!value) throw new Error('useAuthLayout phải nằm trong AuthScene');
  return value;
}

const EASE = cubicBezier(0.3, 0.9, 0.3, 1);
const TONES = [
  { dark: '#5E6684', light: '#AEB5C7' },
  { dark: '#5E6684', light: '#B3BACB' },
  { dark: '#E19DA8', light: '#F6D3D7' },
  { dark: '#A9AFBF', light: '#DDE0E7' },
];
type PetalSpot = { x: number; y: number; size: number; turn: number; tone: number };
const spot = (x: number, y: number, size: number, turn: number, tone: number): PetalSpot => ({
  x,
  y,
  size,
  turn,
  tone,
});

/** Ba cánh nhỏ đậu cạnh cánh lớn. Vị trí tính theo % của nửa màn. */
const RESTING = [spot(80, 9, 64, 24, 2), spot(93, 31, 46, -22, 3), spot(72, 90, 58, 16, 2)];
/** Cánh hoa rơi, chỉ hiện sau khi bấm vào bông hoa. */
const FALLING = [
  spot(30, 17, 150, -18, 1),
  spot(72, 12, 96, 24, 3),
  spot(7, 33, 84, 12, 2),
  spot(54, 37, 224, -8, 0),
  spot(92, 35, 120, 30, 1),
  spot(19, 57, 120, 34, 3),
  spot(80, 61, 250, 14, 1),
  spot(42, 76, 170, -24, 2),
  spot(6, 85, 92, 8, 0),
  spot(96, 86, 120, -14, 3),
  spot(60, 93, 84, 20, 2),
  spot(90, 14, 56, -30, 2),
];
const FALLING_PORTRAIT: Record<number, number | null> = { 0: null, 2: null, 3: 170, 6: 180, 7: 120 };

/** Khung chung của các màn đăng nhập: mái hiên, biển tên, cánh hoa, chữ chìm và cột ô nhập. */
export function AuthScene({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const [formHeight, setFormHeight] = useState(0);
  const [swapped, setSwapped] = useState(false);
  const [touched, setTouched] = useState(false);

  const l = authLayout(width, height, insets.top, formHeight);
  const ms = (n: number) => (still ? 0 : n);
  const columnLeft = swapped ? l.column.leftSwapped : l.column.left;

  // Vùng bấm đổi bên là phần màn hình không có ô nhập.
  const swapArea = l.wide
    ? { top: l.awning, bottom: 0, width: width * 0.47, left: swapped ? width * 0.53 : 0 }
    : {
        top: l.awning,
        height: Math.max(0, height - l.awning - Math.max(l.reserved, height * 0.56)),
        width,
        left: 0,
      };

  return (
    <LayoutContext value={l}>
      <View className="flex-1 overflow-hidden bg-login">
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            bottom: l.mark.bottom,
            left: swapped ? l.mark.leftSwapped : l.mark.left,
            opacity: 0.16,
            transitionProperty: 'left',
            transitionDuration: ms(1000),
            transitionTimingFunction: EASE,
          }}>
          <LogoWatermark width={l.mark.width} />
        </Animated.View>

        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: l.wing.left,
            top: l.wing.top,
            opacity: swapped ? 0 : 1,
            transform: [{ translateX: swapped ? width * -0.72 : 0 }, { rotate: swapped ? '-16deg' : '0deg' }],
            transitionProperty: ['transform', 'opacity'],
            transitionDuration: ms(850),
            transitionTimingFunction: EASE,
          }}>
          <Petal width={(l.wing.height * 188) / 164} light={colors['petal-light']} />
        </Animated.View>

        <Petals l={l} spots={RESTING} side="left" visible={!swapped} still={still} />
        {touched ? <Petals l={l} spots={FALLING} side="right" visible={swapped} still={still} falling /> : null}

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          pointerEvents="box-none"
          style={{ flex: 1 }}>
          <Animated.View
            style={{
              flex: 1,
              width: l.column.width,
              marginLeft: columnLeft,
              transitionProperty: 'marginLeft',
              transitionDuration: ms(800),
              transitionTimingFunction: EASE,
            }}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                flexGrow: 1,
                paddingTop: l.awning + 8 + l.signGapTop,
                paddingBottom: l.padBottom + insets.bottom,
                paddingHorizontal: l.padX,
              }}>
              <HangingSign l={l} swapped={swapped} />
              <View
                style={{
                  flexGrow: 1,
                  paddingTop: 10,
                  alignItems: 'center',
                  justifyContent: l.wide ? 'center' : 'flex-end',
                }}>
                <View
                  onLayout={(e) => setFormHeight(Math.ceil(e.nativeEvent.layout.height))}
                  style={{ width: '100%', maxWidth: l.form.maxWidth }}>
                  {children}
                </View>
              </View>
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>

        <Pressable
          aria-label="Đổi hoa sang bên kia"
          role="button"
          onPress={() => {
            setTouched(true);
            setSwapped(!swapped);
          }}
          style={{ position: 'absolute', ...swapArea }}
        />
        <Awning width={width} height={l.awning} />
      </View>
    </LayoutContext>
  );
}

function Awning({ width, height }: { width: number; height: number }) {
  const h = Math.ceil(height + 20);
  return (
    <View
      pointerEvents="none"
      style={[
        { position: 'absolute', left: 0, top: 0 },
        Platform.OS === 'web' ? { filter: 'drop-shadow(0 9px 9px #373f4424)' } : null,
      ]}>
      <Svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} aria-hidden>
        {awningStripes(width, height).map((s) => {
          const fill = s.dark ? colors.main : '#FFFFFF';
          return [
            <Rect key={`b${s.x}`} x={s.x} y={0} width={s.width} height={s.bodyHeight} fill={fill} />,
            <Path key={`s${s.x}`} d={s.scallop} fill={fill} />,
            <Path key={`o${s.x}`} d={s.scallop} fill="#262B3D" opacity={0.09} />,
          ];
        })}
        <Rect width={width} height={8} fill={colors['main-edge']} />
      </Svg>
    </View>
  );
}

function HangingSign({ l, swapped }: { l: AuthLayout; swapped: boolean }) {
  const s = l.signScale;
  const rope = (x: number) => (
    <View
      style={{
        position: 'absolute',
        left: (x - 1.5) * s,
        bottom: 78 * s,
        width: 3,
        height: l.height,
        backgroundColor: colors.string,
      }}
    />
  );
  return (
    <View
      pointerEvents="none"
      style={{
        width: 226 * s,
        height: 80 * s,
        alignSelf: l.wide ? 'center' : swapped ? 'flex-start' : 'flex-end',
        marginHorizontal: l.wide || l.phone ? 0 : l.width * 0.02,
      }}>
      {rope(36)}
      {rope(190)}
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#FFFFFF',
          borderColor: colors['main-edge'],
          borderWidth: 3 * s,
          borderRadius: 18 * s,
          boxShadow: '0 8px 14px #373F4426',
        }}>
        <Logo width={172 * s} />
      </View>
    </View>
  );
}

type PetalsProps = {
  l: AuthLayout;
  spots: PetalSpot[];
  side: 'left' | 'right';
  visible: boolean;
  still: boolean;
  falling?: boolean;
};

function Petals({ l, spots, side, visible, still, falling = false }: PetalsProps) {
  const top = l.awning * 0.8;
  const boxWidth = l.wide ? l.width / 2 : l.width;
  const boxLeft = l.wide && side === 'right' ? l.width / 2 : 0;
  // Màn dọc: cánh nhỏ chỉ bay ở phần trên, không lẫn vào ô nhập.
  const boxHeight = l.wide ? l.height - top : Math.max(0, l.height - top - Math.max(l.reserved, l.height * 0.54));

  return (
    <View pointerEvents="none" style={{ position: 'absolute', top, left: boxLeft, width: boxWidth, height: boxHeight }}>
      {spots.map((p, k) => {
        let size = p.size;
        if (!l.wide) {
          if (!falling && k < 2) return null;
          const alt = falling ? FALLING_PORTRAIT[k] : undefined;
          if (alt === null) return null;
          size = alt ?? size;
        }
        const w = size * l.petalUnit;
        const h = (w * 164) / 188;
        const delay = still ? 0 : ((k * 73) % 11) * 55;
        const frames: CSSAnimationKeyframes = visible
          ? {
              '0%': { transform: [{ translateY: l.height * -0.7 }, { rotate: '-120deg' }], opacity: 0 },
              '25%': { opacity: 1 },
              '70%': { transform: [{ translateY: l.height * 0.016 }, { rotate: '9deg' }], opacity: 1 },
              '100%': { transform: [{ translateY: 0 }, { rotate: '0deg' }], opacity: 1 },
            }
          : {
              '0%': { transform: [{ translateY: 0 }, { rotate: '0deg' }], opacity: 1 },
              '100%': { transform: [{ translateY: l.height * 0.7 }, { rotate: '90deg' }], opacity: 0 },
            };
        const motion = falling
          ? {
              opacity: visible ? 1 : 0,
              animationName: frames,
              animationDuration: still ? 1 : visible ? 1250 : 550,
              animationDelay: visible ? delay : delay / 2,
              animationFillMode: 'both' as const,
              animationTimingFunction: visible ? cubicBezier(0.25, 0.75, 0.35, 1) : cubicBezier(0.42, 0, 1, 1),
            }
          : {
              opacity: visible ? 1 : 0,
              transform: [{ translateX: visible ? 0 : l.width * -0.3 }],
              transitionProperty: ['transform', 'opacity'] as ('transform' | 'opacity')[],
              transitionDuration: still ? 0 : 700,
              transitionDelay: delay,
              transitionTimingFunction: EASE,
            };
        return (
          <Animated.View
            key={k}
            style={{
              position: 'absolute',
              left: (boxWidth * p.x) / 100 - w / 2,
              top: (boxHeight * p.y) / 100 - h / 2,
              ...motion,
            }}>
            <View style={{ transform: [{ rotate: `${p.turn}deg` }] }}>
              <Petal width={w} {...TONES[p.tone]} />
            </View>
          </Animated.View>
        );
      })}
    </View>
  );
}
