import { getAccessToken } from "../lib/auth"
import { PresupuestoResponse } from "../models/PresupuestoResponse";
import { API_URL } from "../lib/config";

export default async function getPresupuesto(pk: string): Promise<PresupuestoResponse | null>{
     const token = await getAccessToken();
     if(!token){
        console.log("Ocurrio un error al obtener los tokens")
        return null;
     }

    let presupuesto: PresupuestoResponse;

    try{
        const response = await fetch(`${API_URL}/api/presupuesto/${pk}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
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