import type { ExpoConfig } from 'expo/config';

/**
 * The EAS project this app builds under, printed by `eas init` (docs/runbooks/store-release.md).
 * It isn't a secret. Empty until the project exists; EAS can't write it into a dynamic config.
 */
const EAS_PROJECT_ID: string = '';

// The scheme is also the sign-in redirect (studiomanager://auth), registered in infra/identity.
const config: ExpoConfig = {
  name: 'Studio Manager',
  slug: 'studiomanager',
  scheme: 'studiomanager',
  // The version people see. Build numbers are kept by EAS (eas.json: appVersionSource "remote"),
  // so ios.buildNumber and android.versionCode are deliberately not set here.
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: 'io.github.aaronfilson.studiomanager',
    // iPhone layouts only. Turning this on also makes iPad screenshots mandatory in App Store Connect.
    supportsTablet: false,
    infoPlist: {
      // Only HTTPS and the keychain, both the system's own encryption, which is exempt. Without
      // this, App Store Connect asks the export-compliance questions on every upload.
      ITSAppUsesNonExemptEncryption: false,
    },
    // Apple's "required reason" APIs. The app's own code calls none of them; these are the reasons
    // its dependencies declare in their own PrivacyInfo.xcprivacy files (react-native,
    // expo-file-system, expo-constants, expo-application). Apple doesn't reliably read manifests
    // from static pods, so they're repeated here. Check them again after an Expo SDK upgrade.
    privacyManifests: {
      NSPrivacyAccessedAPITypes: [
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp',
          NSPrivacyAccessedAPITypeReasons: ['C617.1', '0A2A.1', '3B52.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults',
          NSPrivacyAccessedAPITypeReasons: ['CA92.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategorySystemBootTime',
          NSPrivacyAccessedAPITypeReasons: ['35F9.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryDiskSpace',
          NSPrivacyAccessedAPITypeReasons: ['E174.1', '85F4.1'],
        },
      ],
    },
  },
  android: {
    package: 'io.github.aaronfilson.studiomanager',
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#f7f4ef',
    },
    // Photos come from the camera or the system photo picker, which needs no permission. Google
    // Play refuses READ_MEDIA_* without an approved declaration, so no dependency may add them.
    blockedPermissions: [
      'android.permission.RECORD_AUDIO',
      'android.permission.READ_MEDIA_IMAGES',
      'android.permission.READ_MEDIA_VIDEO',
      'android.permission.READ_MEDIA_AUDIO',
    ],
  },
  plugins: [
    'expo-router',
    // Only the refresh token is stored, with no biometric prompt, so no Face ID usage string
    ['expo-secure-store', { faceIDPermission: false }],
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 200,
        backgroundColor: '#f7f4ef',
        dark: { image: './assets/splash-icon.png', backgroundColor: '#171412' },
      },
    ],
    [
      'expo-image-picker',
      {
        cameraPermission: 'Studio Manager uses the camera to photograph pieces, so they can be found on the shelf.',
        photosPermission: 'Studio Manager adds the photos you choose to your pieces.',
        microphonePermission: false,
      },
    ],
  ],
  ...(EAS_PROJECT_ID ? { extra: { eas: { projectId: EAS_PROJECT_ID } } } : {}),
};

export default config;
