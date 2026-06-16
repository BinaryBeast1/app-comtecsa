import { Image } from 'react-native';

// Only require the asset that we know exists
const generadoresPhoto = require('../../../assets/cover-photos/generadores.png');

export async function loadCoverPhotoBase64(
  equipmentType: 'generadores' | 'ups' | 'climatizacion' | 'sala-datos'
): Promise<string | null> {
  try {
    let assetSource: any = null;

    // Only load generadores for now
    if (equipmentType === 'generadores') {
      assetSource = generadoresPhoto;
    }

    if (!assetSource) {
      console.warn(`❌ No asset source found for ${equipmentType}`);
      return null;
    }

    // Get the URI from the required module
    const imageUri = Image.resolveAssetSource(assetSource).uri;
    console.log(`🔍 Image URI: ${imageUri}`);

    if (!imageUri) {
      console.warn(`❌ Could not resolve URI for ${equipmentType}`);
      return null;
    }

    // Fetch the image
    console.log(`📥 Fetching image from: ${imageUri}`);
    const response = await fetch(imageUri);
    const blob = await response.blob();

    // Convert to base64
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        try {
          const base64Data = (reader.result as string).split(',')[1];
          console.log(`✅ Successfully loaded cover photo for ${equipmentType}`);
          resolve(
            `<img class="cover-photo" src="data:image/png;base64,${base64Data}" alt="Portada" />`
          );
        } catch (e) {
          console.error(`Error converting to base64:`, e);
          resolve(null);
        }
      };
      reader.onerror = () => {
        console.error(`Failed to read blob`);
        resolve(null);
      };
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error(`Failed to load cover photo for ${equipmentType}:`, error);
    return null;
  }
}