 import { API_URL } from "../lib/config";
 
 interface Usuario {
    username: string;
    password: string;
  }

export default async function userLogin(usuario: Usuario){
     try {
      const response = await fetch(`${API_URL}/api/login/`, {
        method: "post",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify(usuario),
      });

      if (!response.ok) {
        throw new Error("Error en el inicio de sesion!")
      }

      const datos = await response.json();
      return datos
    } catch (error) {
      console.log("Ocurrio un error en el login!", error);
    }
}