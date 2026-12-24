import { Platform } from 'react-native';

export const serif = Platform.select({ ios: 'Georgia', default: 'serif' });