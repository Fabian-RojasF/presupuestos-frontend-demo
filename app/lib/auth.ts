//Codigo con errores en algunas logicas de manejo de tokens, hay que corregirlas o puede provocar errores
import RefreshToken from "../api/refresh_token";
import {jwtDecode} from 'jwt-decode';

//interfaz de Tokens
interface Tokens {
    access: string;
    refresh: string;
  }

//Funcion para obtener el AccesToken Guardado en el localStorage
export async function getAccessToken(){
  const token = localStorage.getItem("accessToken")
  if(!token){
    return null;
  }
  if(isExpired(token)){
    try{
    const nuevo_token = await renovarToken();
    if(!nuevo_token){
      return null;
    }
   return nuevo_token;
   }catch(error){
    console.log("Error de validacion");
    return null
   }
  }
  return token;
}

//Funcion para obtener el refreshToken guardado en el localStorage
export function getRefreshToken(){
  const token = localStorage.getItem("refreshToken")
  if(!token){
    console.log("Error al obtener refresh token")
    return null;
  }
   if(isExpired(token)){
    return null;
  }
  return token;
}

//Funcion para guardar los tokens de inicio de sesion validas
export function guardar_tokens(datos: Tokens){
      localStorage.setItem("accessToken", datos.access)
      localStorage.setItem("refreshToken", datos.refresh)
}

//Funcion para borrar los tokens de inicio de sesion cuando se desloguee
export function borrar_tokens(){
  localStorage.removeItem("accessToken")
  localStorage.removeItem("refreshToken")
}

//Funcion para renovar un token en el caso de que el access token haya expirado
export async function renovarToken(){
  try{
     const tokenActual = getRefreshToken();

     if(!tokenActual){
      console.log("Refresh Token actual invalido");
      borrar_tokens();
      return null;
     }

     const nuevoToken = await RefreshToken();
     if(!nuevoToken){
      console.log("Error al refrescar token")
      borrar_tokens();
      return null
     }

  localStorage.setItem("accessToken", nuevoToken)
  return nuevoToken

  }catch(error){
    console.log("Error al renovar el token!, trata de volver a iniciar sesion");
    borrar_tokens();
    return null;
  }
 
}

//Funcion que, junto con la biblioteca jwt-decode, verifica si el token esta expirado
export function isExpired(token: string){
  interface Decode{
    exp: number;
  }

  try{
  const dato = jwtDecode<Decode>(token)
  if(!dato.exp){
    return true
  }

  const fecha_actual = Date.now() / 1000;
  return dato.exp < fecha_actual
}catch(error){
  console.log("Hubo un error en la sesion!", error)
  return true
}
}

export async function sessionValidator(){
  try{
    const anwser = await getAccessToken();
  if(!anwser){
    console.log("Error en la validacion de la sesion")
    return false
  }
  return true
  }catch(error){
    return false
}    
  }