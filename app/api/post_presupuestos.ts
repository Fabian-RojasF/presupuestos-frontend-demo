import { getAccessToken } from "../lib/auth";
import { Presupuesto } from "../models/Presupuesto";
import { API_URL } from "../lib/config";

export default async function CrearPresupuesto(presupuesto: Presupuesto){

    const token = await getAccessToken();

    try{
        const response = await fetch(`${API_URL}/api/presupuesto`, {
            method: "post",
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(presupuesto)
        })
        if(!response.ok){
            console.log(presupuesto)
            throw new Error("Error al hacer fetch")
        }
        const data = await response.json();

        return data;

    }catch(error){
        console.log("Ha ocurrido un error al crear presupuesto", error)
        return null;
    }
}