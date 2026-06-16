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
import { climatizacionSchema, ClimatizacionFormValues } from '../schemas/climatizacionSchema';
import { generateClimatizacionPdf } from '@/services/pdf/generateClimatizacionPdf';

export function ClimatizacionFormScreen() {
  const [fotos, setFotos] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ClimatizacionFormValues>({
    resolver: zodResolver(climatizacionSchema),
    defaultValues: {
      ubicacion: '',
      fabricanteEvaporadora: '',
      modeloEvaporadora: '',
      serieEvaporadora: '',
      fabricanteCondensadora: '',
      modeloCondensadora: '',
      serieCondensadora: '',
      capacidadBTU: '',
      gasRefrigerante: '',
      tipoDescarga: 'Superior',
      ubicacionPasillo: '',
      sistemaHumidificacion: '',
      consumoElectrico: '',
      sistemaDrenaje: '',
      estadoBombasCondensado: '',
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


  const onSubmit = async (values: ClimatizacionFormValues) => {
    try {
      setIsSubmitting(true);
      const uri = await generateClimatizacionPdf(values, null, fotos);
      Alert.alert('PDF generado', 'Informe de climatización listo.', [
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

  const renderInput = (
    name: keyof ClimatizacionFormValues,
    label: string,
    placeholder: string,
    multiline = false,
  ) => (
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
          />
        )}
      />
    </FormField>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* SECCIÓN 1: IDENTIFICACIÓN */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>1. Identificación</Text>
        {renderInput('ubicacion', 'Ubicación', 'Sala de datos, Pasillo')}
        
        <Text style={styles.subsectionTitle}>Unidad Interior (Evaporadora)</Text>
        {renderInput('fabricanteEvaporadora', 'Fabricante', 'Ej: Stulz, EATON')}
        {renderInput('modeloEvaporadora', 'Modelo', 'Modelo unidad interior')}
        {renderInput('serieEvaporadora', 'Número de Serie', 'SN-0000')}
        
        <Text style={styles.subsectionTitle}>Unidad Exterior (Condensadora)</Text>
        {renderInput('fabricanteCondensadora', 'Fabricante', 'Opcional')}
        {renderInput('modeloCondensadora', 'Modelo', 'Modelo unidad exterior')}
        {renderInput('serieCondensadora', 'Número de Serie', 'Opcional')}
      </View>

      {/* SECCIÓN 2: CAPACIDAD TÉCNICA */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>2. Capacidad Técnica</Text>
        {renderInput('capacidadBTU', 'Capacidad (TR/BTU/kW)', 'Ej: 20 TR o 70 kW')}
        {renderInput('gasRefrigerante', 'Gas Refrigerante', 'Ej: R410A, R134A')}
      </View>

      {/* SECCIÓN 3: CONFIGURACIÓN */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>3. Configuración</Text>
        {renderInput('tipoDescarga', 'Tipo de Descarga', 'Superior / Inferior / Lateral')}
        {renderInput('ubicacionPasillo', 'Ubicación Respecto a Pasillos', 'Pasillo Frío / Pasillo Caliente')}
      </View>

      {/* SECCIÓN 4: COMPONENTES CRÍTICOS */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>4. Componentes Críticos</Text>
        {renderInput('sistemaHumidificacion', 'Sistema de Humidificación', 'Presente / Ausente / Estado')}
        {renderInput('consumoElectrico', 'Consumo Eléctrico (kW)', 'Ej: 12.5 kW')}
        {renderInput('sistemaDrenaje', 'Sistema de Drenaje', 'Funcional / Requiere limpieza / Deficiente')}
        {renderInput('estadoBombasCondensado', 'Estado Bombas de Condensado', 'Operativo / Mantenimiento / Fallo')}
      </View>

      {/* OBSERVACIONES */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Observaciones Adicionales</Text>
        {renderInput('observaciones', 'Notas', 'Estado de limpieza, ruidos, vibraciones, corrosión...', true)}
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
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.secondary, marginBottom: spacing.md },
  subsectionTitle: { fontSize: 14, fontWeight: '600', color: colors.primary, marginTop: spacing.md, marginBottom: spacing.sm },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, fontSize: 14, backgroundColor: colors.background, marginBottom: spacing.md },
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
});
