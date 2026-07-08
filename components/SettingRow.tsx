import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Colors from '@/constants/colors';

type Props = {
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
};

const SettingRow = ({ title, subtitle, trailing }: Props) => (
  <View style={styles.container}>
    <View style={styles.textGroup}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
    {trailing}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  textGroup: {
    flex: 1,
    paddingRight: 16,
    gap: 4,
  },
  title: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '500',
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: 13,
  },
});

export default SettingRow;
