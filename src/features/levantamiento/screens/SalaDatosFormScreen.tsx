import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, Text, TextInput, Alert, Image, TouchableOpacity } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as ImagePicker from 'expo-image-picker';
import { salaDatosSchema, SalaDatosFormValues } from '../schemas/salaDatosSchema';
import { FormField } from '@/components/ui/FormField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { colors, radius, spacing } from '@/constants/theme';
import { generateSalaDatosPdf } from '@/services/pdf/generateSalaDatosPdf';
import * as Sharing from 'expo-sharing';

export function SalaDatosFormScreen() {
  const [fotos, setFotos] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<SalaDatosFormValues>({
    resolver: zodResolver(salaDatosSchema),
    defaultValues: {
      ubicacionEquipo: '',
      coherenciaPlanos: '',
      inventarioComponentes: '',
      estadoOperativo: '',
      integridadFisica: '',
      conectividadMonitoreo: '',
      auditaAlarmas: '',
      documentacionTecnica: '',
      trazabilidadAlimentacion: '',
      analisisCargaRed: '',
      respaldoDocumental: '',
      condicionesInseguras: '',
      observaciones: ''
    }
  });

  const handleTakePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return Alert.alert('Permiso requerido', 'Debes habilitar la cámara.');
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!result.canceled && result.assets[0]?.uri) {
      setFotos(prev => [...prev, result.assets[0].uri]);
    }
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.7, allowsMultipleSelection: true });
    if (!result.canceled) {
      const newUris = result.assets.map(a => a.uri);
      setFotos(prev => [...prev, ...newUris]);
    }
  };


  const onSubmit = async (values: SalaDatosFormValues) => {
    try {
      setIsSubmitting(true);
      const uri = await generateSalaDatosPdf(values, null, fotos);
      Alert.alert('PDF Generado', 'El informe se generó correctamente.', [
        { text: 'Cerrar', style: 'cancel' },
        {
          text: 'Compartir',
          onPress: async () => {
            if (await Sharing.isAvailableAsync()) {
              await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Compartir informe PDF' });
            }
          }
        }
      ]);
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Error al generar PDF');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderInput = (name: keyof SalaDatosFormValues, label: string, placeholder: string, multiline = false) => (
    <FormField label={label} error={errors[name]?.message}>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={[styles.input, multiline && styles.inputMultiline]}
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            placeholder={placeholder}
            multiline={multiline}
            numberOfLines={multiline ? 4 : 1}
          />
        )}
      />
    </FormField>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* SECCIÓN 1: INSPECCIÓN VISUAL Y FUNCIONAL INICIAL */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>1. Inspección Visual y Funcional Inicial</Text>
        {renderInput('ubicacionEquipo', 'Ubicación y Coherencia con Planos', 'Confirmar ubicación exacta dentro del Datacenter/Sala de Radios', true)}
        {renderInput('coherenciaPlanos', 'Coherencia con Planos Existentes', 'Coincide / No coincide / Parcial', true)}
        {renderInput('inventarioComponentes', 'Inventario de Componentes', 'Módulos, gabinetes, sensores externos...', true)}
        {renderInput('estadoOperativo', 'Estado Operativo Actual', 'Normal / Bypass / Apagado / Alarmas activas')}
        {renderInput('integridadFisica', 'Integridad Física', 'Limpieza, corrosión, ruidos, fugas, sobrecalentamiento...', true)}
        {renderInput('conectividadMonitoreo', 'Conectividad y Monitoreo', 'SNMP/Modbus presentes, conexión a red, gestión remota disponible')}
        {renderInput('auditaAlarmas', 'Auditoría de Alarmas', 'Historial de eventos recientes', true)}
        {renderInput('documentacionTecnica', 'Documentación Técnica', 'Diagramas, manuales, protocolos de mantenimiento disponibles')}
      </View>

      {/* SECCIÓN 2: LEVANTAMIENTO DE INFRAESTRUCTURA ELÉCTRICA */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>2. Levantamiento de Infraestructura Eléctrica</Text>
        {renderInput('trazabilidadAlimentacion', 'Trazabilidad de Alimentación', 'Identificar tablero general/distribución que alimenta los equipos', true)}
        {renderInput('analisisCargaRed', 'Análisis de Carga y Red', 'Voltaje, corriente, factor de potencia, porcentaje de carga actual', true)}
        {renderInput('respaldoDocumental', 'Respaldo Documental', 'Diagrama Unilineal disponible o croquis del peinado de cables', true)}
      </View>

      {/* SECCIÓN 3: CONDICIONES INSEGURAS */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>3. Condiciones Inseguras Detectadas</Text>
        {renderInput('condicionesInseguras', 'Condiciones Inseguras', 'Detallar cualquier riesgo detectado durante el levantamiento', true)}
      </View>

      {/* OBSERVACIONES */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Observaciones Adicionales</Text>
        {renderInput('observaciones', 'Notas Generales', 'Comentarios finales sobre el estado general de la sala de datos', true)}
      </View>

      {/* FOTOS */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Evidencia Fotográfica ({fotos.length})</Text>
        <View style={styles.buttonRow}>
          <PrimaryButton label="Tomar Foto" onPress={handleTakePhoto} style={styles.halfButton} />
          <PrimaryButton label="Galería" onPress={handlePickImage} style={styles.halfButton} />
        </View>
        {fotos.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoScroll}>
            {fotos.map((uri, index) => (
              <View key={index} style={styles.photoContainer}>
                <Image source={{ uri }} style={styles.photoPreview} />
                <TouchableOpacity style={styles.removePhotoBtn} onPress={() => setFotos(f => f.filter((_, i) => i !== index))}>
                  <Text style={styles.removePhotoText}>X</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      <PrimaryButton 
        label={isSubmitting ? 'Generando...' : 'Generar Informe PDF'} 
        onPress={handleSubmit(onSubmit)} 
        disabled={isSubmitting} 
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 100 },
  section: { backgroundColor: colors.surface, padding: spacing.lg, borderRadius: radius.lg, marginBottom: spacing.lg, borderWidth: 1, borderColor: colors.border },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.primary, marginBottom: spacing.md },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, fontSize: 14, backgroundColor: colors.background, marginBottom: spacing.md },
  inputMultiline: { minHeight: 100, textAlignVertical: 'top' },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginBottom: spacing.md },
  halfButton: { flex: 1 },
  photoScroll: { marginTop: spacing.sm },
  photoContainer: { position: 'relative', marginRight: 10 },
  photoPreview: { width: 120, height: 120, borderRadius: radius.md, backgroundColor: colors.border },
  removePhotoBtn: { position: 'absolute', top: 5, right: 5, backgroundColor: 'rgba(0,0,0,0.6)', width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
});
