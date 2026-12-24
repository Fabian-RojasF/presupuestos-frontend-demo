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
      <Upbar />
      <main className={styles.page}>
        <section className={styles.workspace}>
          <header className={styles.header}>
            <div className={styles.titleGroup}>
              <h1 className={styles.title}>Plataforma de presupuestos</h1>
              <span className={styles.version}>v1.0</span>
            </div>
          </header>

          <div className={styles.grid}>
            <Link
              href='/presupuesto/crear_presupuesto'
              className={`${styles.card} ${styles.cardPrimary}`}
            >
              <span className={styles.iconWrap} aria-hidden='true'>
                <svg
                  width='22'
                  height='22'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='1.75'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                >
                  <path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' />
                  <polyline points='14 2 14 8 20 8' />
                  <line x1='12' y1='12' x2='12' y2='18' />
                  <line x1='9' y1='15' x2='15' y2='15' />
                </svg>
              </span>

              <div className={styles.cardFooter}>
                <h2 className={styles.cardTitle}>Crear presupuesto</h2>
                <p className={styles.cardHint}>Nuevo documento</p>
              </div>
            </Link>

            <Link
              href='/presupuesto/presupuestos'
              className={`${styles.card} ${styles.cardSecondary}`}
            >
              <span className={styles.iconWrap} aria-hidden='true'>
                <svg
                  width='22'
                  height='22'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='1.75'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                >
                  <path d='M4 6h16' />
                  <path d='M4 12h16' />
                  <path d='M4 18h10' />
                </svg>
              </span>

              <div className={styles.cardFooter}>
                <h2 className={styles.cardTitle}>Ver presupuestos</h2>
                <p className={styles.cardHint}>Historial guardado</p>
              </div>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
