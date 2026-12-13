import { useEffect,useState } from 'react';
import NetInfo,{type NetInfoState}from'@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';
onlineManager.setEventListener(setOnline=>NetInfo.addEventListener((state:NetInfoState)=>setOnline(Boolean(state.isConnected&&state.isInternetReachable!==false))));
export function useOnline(){const[online,setOnline]=useState(true);useEffect(()=>NetInfo.addEventListener(state=>setOnline(Boolean(state.isConnected&&state.isInternetReachable!==false))),[]);return online}
