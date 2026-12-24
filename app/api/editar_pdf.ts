import { getAccessToken } from "../lib/auth"
import { Presupuesto } from "../models/Presupuesto";
import { API_URL } from "../lib/config";

export default async function editarPresupuesto(pk: string, presupuesto: Presupuesto): Promise<Presupuesto | null>{

    const token = await getAccessToken();
     if(!token){
        console.log("Ocurrio un error al obtener los tokens")
        return null;
     }

      try{
        const response = await fetch(`${API_URL}/api/presupuesto/editar/${pk}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(presupuesto)
        })
        if(!response.ok){
            console.log("Error al consultar a la API")
            return null;
        }
        const data = await response.json()
        presupuesto = data;
        console.log(presupuesto)
        return presupuesto
    }
    catch(error){
        console.log("Hubo un error al hacer el fetch!", error)
        return null
    }

}