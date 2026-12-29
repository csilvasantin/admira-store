// #8378 (23-dic-2026): el gemelo del Stream Deck XL ya no es público. Desde el 29-dic-2026 todo /objeto lo cierra
// el perímetro; esta comprobación queda como segunda barrera: sin sesión, al login y de vuelta aquí.
// La API (/objeto/stream-deck/api/*) hace su propia comprobación (sesión, pase o clave del puente).
import {siteForHost,readSession} from '../../_perimetro.js';

export async function onRequest(context){
  const {request,env,next}=context;
  const url=new URL(request.url);
  const site=siteForHost(url.hostname);
  if(!site||!['GET','HEAD'].includes(request.method))return next();
  const session=await readSession(request,env,site).catch(()=>null);
  if(session)return next();
  return new Response(null,{status:302,headers:{Location:'/auth/login?return_to='+encodeURIComponent(url.pathname+url.search),'Cache-Control':'no-store'}});
}
