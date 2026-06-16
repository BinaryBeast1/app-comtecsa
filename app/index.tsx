import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Cpu, FileText, Snowflake, Zap } from 'lucide-react-native';

import { REPORT_TEMPLATES } from '@/constants/reportTemplates';
import { colors, radius, spacing, shadows, tablet } from '@/constants/theme';

const ICONS = {
  generadores: Cpu,
  saladdatos: FileText,
  ups: Zap,
  climatizacion: Snowflake,
} as const;

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isTablet = width >= tablet.minWidth;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LinearGradient colors={['#eff6ff', colors.background]} style={styles.heroBg}>
        <View style={styles.header}>
          <Text style={styles.greeting}>COMTECSA · Levantamiento en terreno</Text>
          <Text style={styles.title}>Selecciona el tipo de informe</Text>
          <Text style={styles.subtitle}>
            Cada plantilla genera un PDF corporativo con portada, datos técnicos y evidencia fotográfica.
          </Text>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.grid, isTablet && styles.gridTablet]}>
          {REPORT_TEMPLATES.map((report) => {
            const Icon = ICONS[report.id];
            return (
              <TouchableOpacity
                key={report.id}
                style={[styles.cardContainer, isTablet && styles.cardTablet]}
                activeOpacity={0.9}
                onPress={() => router.push(`/form/${report.id}`)}
              >
                <ImageBackground
                  source={{ uri: report.coverImage }}
                  style={styles.cardImage}
                  imageStyle={styles.cardImageInner}
                >
                  <LinearGradient
                    colors={['rgba(0,0,0,0.05)', 'rgba(0,0,0,0.85)']}
                    style={styles.cardGradient}
                  >
                    <View style={styles.cardTopRow}>
                      <View style={styles.iconContainer}>
                        <Icon color="#ffffff" size={26} />
                      </View>
                      <View style={styles.codeBadge}>
                        <Text style={styles.codeBadgeText}>{report.documentCode}</Text>
                      </View>
                    </View>
                    <View>
                      <Text style={styles.cardTitle}>{report.title}</Text>
                      <Text style={styles.cardSubtitle}>{report.subtitle}</Text>
                      <Text style={styles.cardDescription}>{report.description}</Text>
                    </View>
                  </LinearGradient>
                </ImageBackground>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  heroBg: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  header: { marginTop: spacing.md, marginBottom: spacing.sm },
  greeting: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  title: { fontSize: 30, fontWeight: '800', color: colors.text, letterSpacing: -0.5 },
  subtitle: { marginTop: spacing.sm, color: colors.textMuted, fontSize: 15, lineHeight: 22, maxWidth: 720 },
  scrollContent: { padding: spacing.lg, paddingBottom: spacing.xxl },
  grid: { gap: spacing.lg },
  gridTablet: { flexDirection: 'row', flexWrap: 'wrap' },
  cardContainer: { ...shadows.md, borderRadius: radius.lg, backgroundColor: colors.surface, height: 240 },
  cardTablet: { width: '48%', flexGrow: 1 },
  cardImage: { flex: 1, justifyContent: 'flex-end' },
  cardImageInner: { borderRadius: radius.lg },
  cardGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: radius.lg,
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  codeBadge: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  codeBadgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  cardTitle: { fontSize: 24, fontWeight: '800', color: '#ffffff', marginBottom: 4 },
  cardSubtitle: { fontSize: 13, color: '#dbeafe', fontWeight: '600', marginBottom: 6 },
  cardDescription: { fontSize: 13, color: '#e2e8f0', lineHeight: 18 },
});
