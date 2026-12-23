import { View, type ViewStyle } from 'react-native';
import { marks, type Stop } from '../state/tour';

/** An empty box over something the tour points at. */
export const Mark = ({ id, style }: { id: Stop; style?: ViewStyle }) => (
  <View ref={marks[id]} collapsable={false} pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, ...style }} />
);
