import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import Colors from '@/constants/colors';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'solid' | 'outline';
  disabled?: boolean;
  style?: ViewStyle;
};

const PrimaryButton = ({ label, onPress, variant = 'solid', disabled, style }: Props) => (
  <Pressable
    style={({ pressed }) => [
      styles.base,
      variant === 'outline' ? styles.outline : styles.solid,
      pressed && styles.pressed,
      disabled && styles.disabled,
      style,
    ]}
    onPress={onPress}
    disabled={disabled}
  >
    <Text style={[styles.label, variant === 'outline' && styles.labelOutline]}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  base: {
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  solid: {
    backgroundColor: Colors.primary,
  },
  outline: {
    borderColor: Colors.primary,
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.background,
  },
  labelOutline: {
    color: Colors.primary,
  },
});

export default PrimaryButton;
