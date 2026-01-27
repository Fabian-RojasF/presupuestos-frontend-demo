"use client";

import getPresupuestos from "../../api/get_presupuestos";
import { descargarPDF } from "../../api/get_pdf";
import styles from "./presupuestos.module.css";
import { useEffect, useState } from "react";
import Upbar from "../../components/Upbar/Upbar";
import { useRouter } from "next/navigation";
import { sessionValidator } from "../../lib/auth";
import { PresupuestoResponse } from "@/app/models/PresupuestoResponse";
export default function Home() {
  const router = useRouter();
  useEffect(() => {
    const validar = async () => {
      try {
        const response = await sessionValidator();
        if (!response) {
          router.push("/auth/login");
        }
      } catch (error) {
        console.log("Error al validar la sesion", error);
        router.push("/auth/login");
      }
    };

    validar();
  }, [router]);

  const [presupuesto, setPresupuesto] = useState<PresupuestoResponse[]>([]);

  useEffect(() => {
    const cargarPresupuestos = async () => {
      setPresupuesto(await getPresupuestos());
    };
    cargarPresupuestos();
  }, []);

  return (
    <div>
      <Upbar></Upbar>
      <div className={styles.contenedorP}>
        {presupuesto.map((p) => (
          <div className={styles.presupuestocont} key={p.id}>
            <p className={styles.name}>Nombre: {p.nombre}</p>
            <p className={styles.name}>
              Fecha de creacion: {p.fecha_emision.split("T")}
            </p>
            <button
              className={styles.descargar}
              onClick={() => {
                descargarPDF(p.id, p.nombre);
              }}
            >
              Descargar PDF
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
