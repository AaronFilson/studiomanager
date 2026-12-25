import config from '../app.config';

interface EasJson {
  cli: { appVersionSource?: string };
  build: Record<string, { autoIncrement?: boolean; distribution?: string; developmentClient?: boolean }>;
}

const eas = jest.requireActual<EasJson>('../eas.json');

/**
 * What the App Store and Google Play check on every upload (docs/planning/29). Each of these is
 * easy to lose in an Expo upgrade or when a new native module arrives, and a store rejection is a
 * slow way to find out.
 */
describe('store configuration', () => {
  it('declares that the app uses only exempt encryption', () => {
    expect(config.ios?.infoPlist).toMatchObject({ ITSAppUsesNonExemptEncryption: false });
  });

  it("gives Apple a reason for each required-reason API the app's dependencies call", () => {
    const declared = Object.fromEntries(
      (config.ios?.privacyManifests?.NSPrivacyAccessedAPITypes ?? []).map((entry) => [
        entry.NSPrivacyAccessedAPIType,
        entry.NSPrivacyAccessedAPITypeReasons,
      ]),
    );

    expect(declared).toEqual({
      NSPrivacyAccessedAPICategoryFileTimestamp: ['C617.1', '0A2A.1', '3B52.1'],
      NSPrivacyAccessedAPICategoryUserDefaults: ['CA92.1'],
      NSPrivacyAccessedAPICategorySystemBootTime: ['35F9.1'],
      NSPrivacyAccessedAPICategoryDiskSpace: ['E174.1', '85F4.1'],
    });
  });

  it('never asks Android for the microphone or for the whole photo library', () => {
    expect(config.android?.blockedPermissions).toEqual(
      expect.arrayContaining([
        'android.permission.RECORD_AUDIO',
        'android.permission.READ_MEDIA_IMAGES',
        'android.permission.READ_MEDIA_VIDEO',
      ]),
    );
    const picker = config.plugins?.find((plugin) => Array.isArray(plugin) && plugin[0] === 'expo-image-picker');
    expect(picker).toEqual(['expo-image-picker', expect.objectContaining({ microphonePermission: false })]);
  });

  it('says why it wants the camera and the chosen photos', () => {
    const picker = config.plugins?.find((plugin) => Array.isArray(plugin) && plugin[0] === 'expo-image-picker');
    expect(picker).toEqual([
      'expo-image-picker',
      expect.objectContaining({
        cameraPermission: expect.stringContaining('camera') as string,
        photosPermission: expect.stringContaining('photos') as string,
      }),
    ]);
  });

  it('keeps the sign-in redirect scheme that infra/identity registers', () => {
    expect(config.scheme).toBe('studiomanager');
  });

  it('uses the same application id on both platforms', () => {
    expect(config.ios?.bundleIdentifier).toBe(config.android?.package);
  });

  it('is built for phones only, so no iPad screenshots are owed', () => {
    expect(config.ios?.supportsTablet).toBe(false);
  });

  it('leaves build numbers to EAS', () => {
    expect(eas.cli.appVersionSource).toBe('remote');
    expect(eas.build.production?.autoIncrement).toBe(true);
    // With a remote version source these two are ignored, and a stale value here would mislead
    expect(config.ios?.buildNumber).toBeUndefined();
    expect(config.android?.versionCode).toBeUndefined();
  });

  it('only the development profile ships the dev client', () => {
    const withDevClient = Object.entries(eas.build)
      .filter(([, profile]) => profile.developmentClient === true)
      .map(([name]) => name);
    expect(withDevClient).toEqual(['development']);
  });
});
