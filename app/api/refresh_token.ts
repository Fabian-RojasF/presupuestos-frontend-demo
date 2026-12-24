import { API_URL } from "../lib/config";

export default async function RefreshToken(){

    interface Token{
        refresh: string;
    }

    const nuevo_token = localStorage.getItem("refreshToken");
    if(!nuevo_token){
       console.log("Error en la busqueda del token")
       return null;
    }

    try{
        const refresh: Token = {
            refresh: nuevo_token
        }

        const response = await fetch(`${API_URL}/api/refresh`, {
            method: "post",
            headers: {
                "content-type": "application/json",
            },
            body: JSON.stringify(refresh),

        })

        if(!response.ok){
            throw new Error("Error al renovar token");
        }

        const access = await response.json()
        return access.access
    }catch(error){
        console.log("Ha ocurrio un errorsito", error)
        return null;
    }
}