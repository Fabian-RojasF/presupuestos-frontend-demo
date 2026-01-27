import { getAccessToken } from "../lib/auth"
import { PresupuestoResponse } from "../models/PresupuestoResponse";
import { API_URL } from "../lib/config";

export default async function getPresupuestos(){
     const token = await getAccessToken();
     if(!token){
        console.log("Ocurrio un error al obtener los tokens")
        return [];
     }

    let presupuesto: PresupuestoResponse[] = [];

    try{
        const response = await fetch(`${API_URL}/api/presupuesto`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        })
        if(!response.ok){
            console.log("Error al consultar a la API")
            return [];
        }
        const data = await response.json()
        presupuesto = data;
        console.log(presupuesto)
        return presupuesto
    }
    catch(error){
        console.log("Hubo un error al hacer el fetch!", error)
        return []
    }
}