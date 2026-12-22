// Expo substitutes these direct references at build time.
export const apiKeys = {
  myhomeNotice: process.env.EXPO_PUBLIC_MYHOME_NOTICE_KEY ?? '',
  myhomeComplex: process.env.EXPO_PUBLIC_MYHOME_COMPLEX_KEY ?? '',
  applyhome: process.env.EXPO_PUBLIC_DATA_GO_KR_KEY ?? '',
};
