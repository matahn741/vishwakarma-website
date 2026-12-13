import * as SecureStore from 'expo-secure-store';
export const keys={access:'vd.mobile.access',refresh:'vd.mobile.refresh',user:'vd.mobile.user',biometric:'vd.mobile.biometric',device:'vd.mobile.device'} as const;
export async function saveTokens(access:string,refresh:string|undefined,user:unknown,remember:boolean){await SecureStore.setItemAsync(keys.access,access);if(remember)await SecureStore.setItemAsync(keys.refresh,refresh||'');else await SecureStore.deleteItemAsync(keys.refresh);await SecureStore.setItemAsync(keys.user,JSON.stringify(user))}
export async function saveSession(access:string,refresh:string,user:unknown){await SecureStore.setItemAsync(keys.access,access);await SecureStore.setItemAsync(keys.refresh,refresh);await SecureStore.setItemAsync(keys.user,JSON.stringify(user))}
export async function clearSession(){await Promise.all([keys.access,keys.refresh,keys.user,keys.biometric].map(key=>SecureStore.deleteItemAsync(key)))}
