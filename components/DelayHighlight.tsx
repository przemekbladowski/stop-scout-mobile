// components/DelayHighlight.tsx
import React, { useEffect, useMemo } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { DepartureDelay } from '../src/domain/value-objects/DepartureDelay';

interface DelayHighlightProps {
  delayInSeconds: number | null | undefined;
}

export function DelayHighlight({ delayInSeconds }: DelayHighlightProps) {
  const { severity, formattedText, shouldAnimate } = new DepartureDelay(delayInSeconds);
  // Stabilna instancja Animated.Value bez odczytu ref.current w trakcie renderu.
  const opacityAnim = useMemo(() => new Animated.Value(1), []);

  useEffect(() => {
    if (shouldAnimate) {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(opacityAnim, {
            toValue: 0.25,
            duration: 700,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 1,
            duration: 700,
            useNativeDriver: true,
          }),
        ])
      );
      animation.start();

      return () => animation.stop();
    } else {
      opacityAnim.setValue(1);
    }
  }, [shouldAnimate, opacityAnim]);

  const colorStyle =
    severity === 'ON_TIME'
      ? styles.onTime
      : severity === 'MINOR'
        ? styles.minorDelay
        : styles.majorDelay;

  return (
    <Animated.Text style={[styles.baseText, colorStyle, { opacity: opacityAnim }]}>
      {formattedText}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  baseText: {
    fontSize: 12,
  },
  onTime: {
    color: '#16A34A',
    fontWeight: 'normal',
  },
  minorDelay: {
    color: '#D97706',
    fontWeight: 'normal',
  },
  majorDelay: {
    color: '#DC2626',
    fontWeight: 'bold',
  },
});
