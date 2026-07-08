import { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Colors from '@/constants/colors';

type SectionCardProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
}>;

const SectionCard = ({ title, subtitle, children }: SectionCardProps) => (
  <View style={styles.card}>
    <Text style={styles.title}>{title}</Text>
    {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    <View style={styles.content}>{children}</View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: 14,
  },
  content: {
    gap: 12,
  },
});

export default SectionCard;
