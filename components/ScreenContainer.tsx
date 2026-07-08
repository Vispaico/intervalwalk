import { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Colors from '@/constants/colors';

type ScreenContainerProps = PropsWithChildren<{
  padded?: boolean;
}>;

const ScreenContainer = ({ children, padded = true }: ScreenContainerProps) => {
  return (
    <ScrollView style={styles.wrapper} contentContainerStyle={[styles.content, padded && styles.padded]}>
      <View style={styles.inner}>{children}</View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingBottom: 48,
  },
  padded: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  inner: {
    gap: 24,
  },
});

export default ScreenContainer;
