/**
 * Modo app: Tramo instalado (PWA o la app de Google Play) o recorrido bajo /app.
 * La clase `modo-app` en <html> decide qué se ve; la portada y /demo del navegador no cambian.
 */
export type Rol = 'cliente' | 'especialista';
const CLAVE_ROL = 'tramo-rol';

/** Corre en <head> antes de pintar: así la portada nunca parpadea en la app instalada. */
export const SCRIPT_MODO_APP = `(function(){try{
var l=location,p=l.pathname,h=document.documentElement,s=null;
try{s=sessionStorage.getItem('tramo-app')}catch(e){}
var inst=s==='instalada'||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: minimal-ui)').matches||navigator.standalone===true||/[?&]source=pwa/.test(l.search)||document.referrer.indexOf('android-app://')===0;
var enApp=p==='/app'||p.indexOf('/app/')===0;
if(inst||enApp){try{sessionStorage.setItem('tramo-app',inst?'instalada':'web')}catch(e){}}
var fuera=p==='/'||p==='/demo';
if(inst&&fuera){h.classList.add('modo-app');l.replace('/app');return}
if(inst||enApp||(s&&!fuera))h.classList.add('modo-app')}catch(e){}})()`;

export const enModoApp = () => typeof document !== 'undefined' && document.documentElement.classList.contains('modo-app');

export function leerRol(): Rol | null {
  try {
    const r = localStorage.getItem(CLAVE_ROL);
    return r === 'cliente' || r === 'especialista' ? r : null;
  } catch {
    return null;
  }
}

export function guardarRol(rol: Rol) {
  try {
    localStorage.setItem(CLAVE_ROL, rol);
  } catch {}
}

export const inicioDe = (rol: Rol) => (rol === 'cliente' ? '/app/cliente' : '/app/especialista');
