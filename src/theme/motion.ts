import { Easing, FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';

/**
 * Единый «строгий» язык движения: без пружин и перелётов,
 * короткие длительности и одна кривая замедления.
 */
export const motion = {
  fast: 120,
  base: 180,
  slow: 260,
  easing: Easing.bezier(0.2, 0, 0, 1),
};

export const timing = (duration: number = motion.base) => ({ duration, easing: motion.easing });

/**
 * Готовый конфиг возврата карточки после свайпа. Для worklet-обработчиков жестов:
 * внутри worklet нельзя вызывать обычные JS-функции (например, timing()) —
 * на устройстве это роняет приложение. Easing.bezierFn сам является worklet-функцией.
 */
export const SNAP_BACK_TIMING = { duration: motion.base, easing: Easing.bezierFn(0.2, 0, 0, 1) };

export const enterFade = FadeIn.duration(motion.base).easing(motion.easing);
export const exitFade = FadeOut.duration(motion.fast).easing(motion.easing);
export const layoutShift = LinearTransition.duration(motion.base).easing(motion.easing);
