import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, Text, TextInput, Alert, TouchableOpacity, Image } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as ImagePicker from 'expo-image-picker';
import { generadoresSchema, GeneradoresFormValues } from '../schemas/generadoresSchema';
import { FormField } from '@/components/ui/FormField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { colors, radius, spacing } from '@/constants/theme';
import { generateGeneradoresPdf } from '@/services/pdf/generateGeneradoresPdf';
import * as Sharing from 'expo-sharing';

export function GeneradoresFormScreen() {
  const [fotos, setFotos] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<GeneradoresFormValues>({
    resolver: zodResolver(generadoresSchema),
    defaultValues: {
      ubicacion: '', fabricante: '', modelo: '', nSerie: '', anoFabricacion: '',
      potenciaStandby: '', potenciaPrime: '', voltajeSalida: '',
      marcaMotor: '', modeloMotor: '', horometro: '',
      modeloPanelControl: '', estadoTTA: '',
      filtroAceite: '', filtroCombustible: '', filtroAire: '',
      cantidadBaterias: '', voltajeBaterias: '', estadoBornes: '',
      fugasAceite: '', fugasRefrigerante: '', nivelCombustible: '',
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


  const onSubmit = async (values: GeneradoresFormValues) => {
    try {
      setIsSubmitting(true);
      const uri = await generateGeneradoresPdf(values, null, fotos);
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

  const renderInput = (name: keyof GeneradoresFormValues, label: string, placeholder: string, keyboardType: any = 'default') => (
    <FormField label={label} error={errors[name]?.message}>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            placeholder={placeholder}
            keyboardType={keyboardType}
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
        {renderInput('ubicacion', 'Ubicación / Faena', 'Ej: Sala Eléctrica 1')}
        {renderInput('fabricante', 'Fabricante / Ensamblador', 'Ej: Cummins')}
        {renderInput('modelo', 'Modelo del Grupo', 'Ej: C150D5')}
        {renderInput('nSerie', 'Número de Serie', 'Ej: 12345678')}
        {renderInput('anoFabricacion', 'Año de Fabricación', 'Ej: 2020', 'numeric')}
      </View>

      {/* SECCIÓN 2: CAPACIDAD OPERATIVA */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>2. Capacidad Operativa</Text>
        {renderInput('potenciaStandby', 'Potencia Standby (kVA/kW)', 'Ej: 150 kVA')}
        {renderInput('potenciaPrime', 'Potencia Prime (kVA/kW)', 'Ej: 135 kVA')}
        {renderInput('voltajeSalida', 'Voltaje Nominal de Salida', 'Ej: 400/230V')}
      </View>

      {/* SECCIÓN 3: MOTOR Y ALTERNADOR */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>3. Motor y Alternador</Text>
        {renderInput('marcaMotor', 'Marca del Motor', 'Ej: Cummins')}
        {renderInput('modeloMotor', 'Modelo del Motor', 'Ej: QSB6.7')}
        {renderInput('horometro', 'Horómetro (horas operación)', 'Ej: 2500', 'numeric')}
      </View>

      {/* SECCIÓN 4: CONTROL Y TRANSFERENCIA */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>4. Control y Transferencia</Text>
        {renderInput('modeloPanelControl', 'Modelo Panel de Control', 'Ej: DSE 8620')}
        {renderInput('estadoTTA', 'Estado TTA/ATS', 'Operativo / Requiere mantenimiento')}
      </View>

      {/* SECCIÓN 5: CONSUMIBLES */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>5. Consumibles</Text>
        {renderInput('filtroAceite', 'Identificación Filtro Aceite', 'Ej: Referencia LF3596')}
        {renderInput('filtroCombustible', 'Identificación Filtro Combustible', 'Ej: Referencia FF5421')}
        {renderInput('filtroAire', 'Identificación Filtro Aire', 'Ej: Referencia AF27974')}
      </View>

      {/* SECCIÓN 6: SISTEMA DE ARRANQUE */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>6. Sistema de Arranque</Text>
        {renderInput('cantidadBaterias', 'Cantidad de Baterías', 'Ej: 8', 'numeric')}
        {renderInput('voltajeBaterias', 'Voltaje Baterías', 'Ej: 24V')}
        {renderInput('estadoBornes', 'Estado de Bornes', 'Bueno / Corrosión / Limpieza requerida')}
      </View>

      {/* SECCIÓN 7: ESTADO MECÁNICO */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>7. Estado Mecánico</Text>
        {renderInput('fugasAceite', 'Fugas de Aceite', 'No / Leves / Significativas')}
        {renderInput('fugasRefrigerante', 'Fugas de Refrigerante', 'No / Leves / Significativas')}
        {renderInput('nivelCombustible', 'Nivel de Combustible', 'Lleno / 3/4 / 1/2 / Bajo')}
      </View>

      {/* OBSERVACIONES */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Observaciones Adicionales</Text>
        {renderInput('observaciones', 'Notas', 'Observaciones adicionales...')}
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
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  section: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: radius.lg,
    marginBottom: spacing.lg,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.md,
  },
  sectionSubtext: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: spacing.md,
    fontStyle: 'italic',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 14,
    color: colors.text,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: spacing.md,
  },
  halfButton: {
    flex: 1,
  },
  photoScroll: {
    marginTop: spacing.sm,
  },
  photoContainer: {
    position: 'relative',
    marginRight: 10,
  },
  photoPreview: {
    width: 120,
    height: 120,
    borderRadius: radius.md,
    backgroundColor: colors.border,
  },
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
