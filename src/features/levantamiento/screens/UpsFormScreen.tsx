import React, { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';

import { FormField } from '@/components/ui/FormField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { colors, radius, spacing } from '@/constants/theme';
import { upsSchema, UpsFormValues } from '../schemas/upsSchema';
import { generateUpsPdf } from '@/services/pdf/generateUpsPdf';

export function UpsFormScreen() {
  const [fotos, setFotos] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<UpsFormValues>({
    resolver: zodResolver(upsSchema),
    defaultValues: {
      ubicacion: '',
      fabricante: '',
      modelo: '',
      nSerie: '',
      potenciaKva: '',
      factorPotencia: '',
      anoFabricacion: '',
      tipoArquitectura: 'Online doble conversión',
      fasesEntrada: 'Trifásica',
      fasesSalida: 'Trifásica',
      tension: '',
      frecuencia: '50',
      tableroBypass: '',
      modulosPotenciaInstalados: '',
      modulosPotenciaOperativos: '',
      versionFirmware: '',
      historicoAlarmas: '',
      tipoSuelo: '',
      calidadAnclajeSmico: '',
      observaciones: '',
    },
  });

  const handleTakePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return Alert.alert('Permiso requerido', 'Debes habilitar la cámara.');
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!result.canceled && result.assets[0]?.uri) setFotos((prev) => [...prev, result.assets[0].uri]);
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.7, allowsMultipleSelection: true });
    if (!result.canceled) {
      const newUris = result.assets.map(a => a.uri);
      setFotos(prev => [...prev, ...newUris]);
    }
  };


  const onSubmit = async (values: UpsFormValues) => {
    try {
      setIsSubmitting(true);
      const uri = await generateUpsPdf(values, null, fotos);
      Alert.alert('PDF generado', 'Informe UPS listo.', [
        { text: 'Cerrar', style: 'cancel' },
        {
          text: 'Compartir',
          onPress: async () => {
            if (await Sharing.isAvailableAsync()) {
              await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
            }
          },
        },
      ]);
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'No se pudo generar el PDF');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderInput = (name: keyof UpsFormValues, label: string, placeholder: string, multiline = false, keyboardType: any = 'default') => (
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
            keyboardType={keyboardType}
          />
        )}
      />
    </FormField>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* SECCIÓN 1: DATOS NOMINALES */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>1. Datos Nominales</Text>
        {renderInput('ubicacion', 'Ubicación', 'Sala eléctrica')}
        {renderInput('fabricante', 'Fabricante', 'Ej: APC, Eaton, Legrand')}
        {renderInput('modelo', 'Modelo', 'Ej: Symmetra')}
        {renderInput('nSerie', 'Número de Serie', 'SN-0000')}
        {renderInput('potenciaKva', 'Potencia (kVA/kW)', '100 kVA')}
        {renderInput('factorPotencia', 'Factor de Potencia', '0.9', 'decimal')}
        {renderInput('anoFabricacion', 'Año de Fabricación', 'Ej: 2020', 'numeric')}
      </View>

      {/* SECCIÓN 2: ARQUITECTURA */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>2. Arquitectura</Text>
        {renderInput('tipoArquitectura', 'Tipo (Online/Interactiva)', 'Online doble conversión')}
        {renderInput('fasesEntrada', 'Fases de Entrada', 'Monofásica / Trifásica')}
        {renderInput('fasesSalida', 'Fases de Salida', 'Monofásica / Trifásica')}
      </View>

      {/* SECCIÓN 3: PARÁMETROS ELÉCTRICOS */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>3. Parámetros Eléctricos</Text>
        {renderInput('tension', 'Tensión de Operación (V)', 'Ej: 400V')}
        {renderInput('frecuencia', 'Frecuencia (Hz)', '50', 'numeric')}
        {renderInput('tableroBypass', 'Tablero de Bypass', 'Interno / Externo')}
      </View>

      {/* SECCIÓN 4: CONFIGURACIÓN MODULAR */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>4. Configuración Modular (si aplica)</Text>
        {renderInput('modulosPotenciaInstalados', 'Módulos de Potencia Instalados', 'Ej: 4', 'numeric')}
        {renderInput('modulosPotenciaOperativos', 'Módulos Operativos', 'Ej: 4', 'numeric')}
      </View>

      {/* SECCIÓN 5: SISTEMA */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>5. Sistema</Text>
        {renderInput('versionFirmware', 'Versión de Firmware', 'Ej: 3.2.1')}
        {renderInput('historicoAlarmas', 'Historial de Eventos/Alarmas', 'Eventos activos...', true)}
      </View>

      {/* SECCIÓN 6: ENTORNO */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>6. Entorno</Text>
        {renderInput('tipoSuelo', 'Tipo de Suelo', 'Falso piso / Radier')}
        {renderInput('calidadAnclajeSmico', 'Calidad de Anclaje Sísmico', 'Buena / Regular / Deficiente')}
      </View>

      {/* OBSERVACIONES */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Observaciones Adicionales</Text>
        {renderInput('observaciones', 'Notas', 'Observaciones adicionales...', true)}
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

      <PrimaryButton label={isSubmitting ? 'Generando...' : 'Generar Informe PDF'} onPress={handleSubmit(onSubmit)} disabled={isSubmitting} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 100 },
  section: { backgroundColor: colors.surface, padding: spacing.lg, borderRadius: radius.lg, marginBottom: spacing.lg, borderWidth: 1, borderColor: colors.border },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.primary, marginBottom: spacing.md },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, fontSize: 14, backgroundColor: colors.background },
  inputMultiline: { minHeight: 100, textAlignVertical: 'top' },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: spacing.md,
  },
  halfButton: {
    flex: 1,
  },
  photoScroll: { marginTop: spacing.sm },
  photoContainer: {
    position: 'relative',
    marginRight: 10,
  },
  photoPreview: { width: 120, height: 120, borderRadius: radius.md, backgroundColor: colors.border },
  removePhotoBtn: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removePhotoText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
});
