# Informe Levantamiento App (PoC)

Aplicación móvil **offline-first** para tablets Android. Permite capturar datos de levantamiento en terreno y generar un **PDF corporativo** a partir de una plantilla HTML/CSS.

## Requisitos

- Node.js 20 LTS
- Android Studio (emulador tablet) o tablet física con [Expo Go](https://expo.dev/go) / build de desarrollo

## Instalación paso a paso

```bash
cd "Informe Levantamiento app"
npm install
npx expo start
```

Presiona `a` para abrir en Android.

## Librerías recomendadas (y para qué sirven)

| Librería | Uso en este proyecto |
|---|---|
| **expo** + **expo-router** | Framework base, navegación file-based |
| **react-hook-form** + **zod** + **@hookform/resolvers** | Formularios tipados y validación |
| **expo-sqlite** | Persistencia offline estructurada (levantamientos, estado sync) |
| **expo-file-system** | Copia local de fotos y PDFs en almacenamiento del dispositivo |
| **expo-image-picker** | Captura de fotos desde cámara |
| **expo-print** | Render HTML/CSS → PDF nativo |
| **expo-sharing** | Compartir PDF generado |
| **@react-native-community/datetimepicker** | Selector de fecha en tablet |

### Instalación explícita (si agregas módulos uno a uno)

```bash
npx expo install expo-router expo-sqlite expo-file-system expo-print expo-sharing expo-image-picker @react-native-async-storage/async-storage @react-native-community/datetimepicker react-native-safe-area-context react-native-screens
npm install react-hook-form zod @hookform/resolvers
```

## Estructura de carpetas

```
app/                          # Rutas (Expo Router)
src/
  components/ui/              # Componentes reutilizables
  constants/                  # Tema, breakpoints tablet
  features/levantamiento/     # Pantallas y lógica de dominio
  services/
    pdf/                      # Plantilla HTML + generación PDF
    storage/                  # SQLite + archivos locales
  types/                      # Tipos TypeScript
  utils/                      # Helpers
assets/                       # Iconos e imágenes de la app
```

## Flujo offline-first (PoC)

1. Usuario completa formulario → datos en **SQLite** (`sync_status = pending`).
2. Foto de cámara → copia persistente en `FileSystem.documentDirectory/photos/`.
3. Al generar PDF → `expo-print` convierte HTML/CSS a PDF.
4. PDF se mueve a `documentDirectory/reports/` y se vincula al registro.
5. (Futuro) Cola de sincronización sube registros + archivos cuando hay red.

## Próximos pasos sugeridos

- Firma digital (`react-native-signature-canvas` + base64 en PDF)
- Cola de sync con reintentos (`@tanstack/react-query` + API REST)
- Listado de borradores pendientes
- Build productivo con EAS (`eas build -p android`)
