"use client";
import styles from "./inicio.module.css";
import Upbar from "./components/Upbar/Upbar";
import { sessionValidator } from "./lib/auth";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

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

  return (
    <div>
      <Upbar></Upbar>
      <div className={styles.contenedorPrincipal}>
        <h1>Plataforma de presupuestos</h1>
      </div>
      <div className={styles.contenedorLinks}>
        <Link className={styles.link} href='/presupuesto/crear_presupuesto'>
          <div className={styles.cont}>
            <h2 className={styles.font}>Crear presupuesto</h2>
          </div>
        </Link>
        <Link className={styles.link} href='/presupuesto/presupuestos'>
          <div className={styles.cont}>
            <h2 className={styles.font}>Ver Presupuestos</h2>
          </div>
        </Link>
      </div>
    </div>
  );
}
