import { borrar_tokens, getAccessToken } from "../lib/auth";
import { API_URL } from "../lib/config";

export async function descargarPDF(id: number, nombre: string){
    const token = await getAccessToken();
    if(!token){
      console.log("Error con los tokens!")
      return
    }
    try {
      const response = await fetch(
        `${API_URL}/api/presupuesto/pdf/${id}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        if (response.status == 401) {
          alert("Errror de autentificacion! Inicie sesion otra vez");
          borrar_tokens();
          return;
        }
        console.log("Error al hacer la solicitud a la API");
        return;
      }
      const blob = await response.blob();
      if(blob.size === 0){
        console.log("Error al generar el PDF")
        return;
      }
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${nombre}.pdf`;
      link.click();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert("Error al descargar PDF");
      return
    }
}