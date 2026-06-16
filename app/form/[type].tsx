import { useLocalSearchParams, useRouter } from 'expo-router';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { getReportTemplate } from '@/constants/reportTemplates';
import { colors, spacing, radius } from '@/constants/theme';
import { GeneradoresFormScreen } from '@/features/levantamiento/screens/GeneradoresFormScreen';
import { SalaDatosFormScreen } from '@/features/levantamiento/screens/SalaDatosFormScreen';
import { UpsFormScreen } from '@/features/levantamiento/screens/UpsFormScreen';
import { ClimatizacionFormScreen } from '@/features/levantamiento/screens/ClimatizacionFormScreen';

export default function FormScreenWrapper() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const router = useRouter();
  const template = getReportTemplate(type ?? '');

  const renderForm = () => {
    switch (type) {
      case 'generadores':
        return <GeneradoresFormScreen />;
      case 'saladdatos':
        return <SalaDatosFormScreen />;
      case 'ups':
        return <UpsFormScreen />;
      case 'climatizacion':
        return <ClimatizacionFormScreen />;
      default:
        return (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Plantilla no encontrada: {type}</Text>
          </View>
        );
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[template?.accentColor ?? colors.primary, template?.accentDark ?? colors.primaryDark]}
        style={styles.headerGradient}
      >
        <SafeAreaView edges={['top']} />
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft color="#ffffff" size={24} />
          </TouchableOpacity>
          <View style={styles.titleWrap}>
            <Text style={styles.docCode}>{template?.documentCode ?? 'Informe'}</Text>
            <Text style={styles.title}>{template?.title ?? 'Nuevo informe'}</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>
      </LinearGradient>

      <View style={styles.content}>{renderForm()}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerGradient: {
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    zIndex: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    marginTop: spacing.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleWrap: { alignItems: 'center', flex: 1 },
  docCode: { color: 'rgba(255,255,255,0.85)', fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
  title: { fontSize: 20, fontWeight: '800', color: '#ffffff' },
  content: { flex: 1, marginTop: -spacing.sm },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: colors.danger, fontSize: 16 },
});
