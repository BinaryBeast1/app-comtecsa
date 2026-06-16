# Instalar la app en la tablet Android

Guía para **Opción A (Expo Go)** y **Opción C (APK instalable)**.

---

## Problema resuelto: SDK 52 vs SDK 54

El proyecto ya está actualizado a **Expo SDK 54**, compatible con la versión actual de **Expo Go** en Play Store.

---

## Opción A — Probar con Expo Go (desarrollo)

### En la tablet
1. Instala **Expo Go** desde Play Store (versión actual, SDK 54).
2. Conecta la tablet a la **misma Wi‑Fi** que el PC.

### En el PC
```powershell
cd "C:\Users\Joaquín Moya\Desktop\Informe Levantamiento app"
npm install
npx expo start
```

Escanea el QR con Expo Go.

Si no conecta:
```powershell
npx expo start --tunnel
```

> **Nota:** Con Expo Go el PC debe estar encendido. Para terreno sin PC, usa la Opción C.

---

## Opción C — APK instalable en la tablet (recomendado para terreno)

Genera un archivo `.apk` que instalas directamente en la tablet, **sin Expo Go y sin PC encendido**.

### Requisitos (solo una vez)
1. Cuenta gratuita en [expo.dev](https://expo.dev/signup)
2. Node.js instalado en el PC

### Pasos

#### 1. Instalar dependencias
```powershell
cd "C:\Users\Joaquín Moya\Desktop\Informe Levantamiento app"
npm install
```

#### 2. Iniciar sesión en Expo
```powershell
npx eas-cli login
```
Usa el email y contraseña de tu cuenta expo.dev.

#### 3. Vincular el proyecto (solo la primera vez)
```powershell
npx eas-cli init
```
- Elige crear un proyecto nuevo cuando pregunte.
- Esto agrega el `projectId` en `app.json`.

#### 4. Generar el APK
```powershell
npm run build:apk
```

O usa el asistente:
```powershell
.\build-apk.ps1
```

El build se ejecuta en la nube de Expo (10–20 minutos). Al terminar verás un enlace como:
```
https://expo.dev/accounts/TU_USUARIO/projects/informe-levantamiento-app/builds/...
```

#### 5. Instalar en la tablet

**Método A — Descargar en la tablet**
1. Abre el enlace del build en el navegador de la tablet.
2. Descarga el archivo `.apk`.
3. Si Android pide permiso: **Ajustes → Seguridad → Instalar apps desconocidas** (permite el navegador o “Archivos”).
4. Abre el APK descargado e instala.

**Método B — USB**
1. Descarga el APK en el PC desde expo.dev.
2. Copia el archivo a la tablet (USB, Drive, email, etc.).
3. Abre el APK con el administrador de archivos e instala.

#### 6. Permisos en la tablet
Al abrir la app por primera vez, acepta:
- **Cámara** (para fotos del levantamiento)
- **Almacenamiento** (para guardar PDFs)

---

## Comandos útiles

| Comando | Descripción |
|---------|-------------|
| `npx expo start` | Probar con Expo Go |
| `npm run build:apk` | Generar APK instalable |
| `npx eas-cli build:list` | Ver builds anteriores |

---

## Solución de problemas

| Error | Solución |
|-------|----------|
| SDK incompatible | Ya corregido: proyecto en SDK 54 |
| `eas: command not found` | Usa `npx eas-cli login` y `npx eas build` |
| No instala el APK | Activa “orígenes desconocidos” en Android |
| Build falla | Ejecuta `npm install` y vuelve a intentar |

---

## Próximos builds

Cuando cambies el código y quieras una nueva versión en la tablet:

1. Sube `version` en `app.json` (ej. `1.0.1`)
2. Sube `android.versionCode` (ej. `2`)
3. Ejecuta `npm run build:apk`
4. Instala el nuevo APK (sobreescribe la versión anterior)
