"use client";

import getPresupuestos from "../../api/get_presupuestos";
import { descargarPDF } from "../../api/get_pdf";
import styles from "./presupuestos.module.css";
import { useEffect, useState } from "react";
import Upbar from "../../components/Upbar/Upbar";
import { useRouter } from "next/navigation";
import { sessionValidator } from "../../lib/auth";
import { PresupuestoResponse } from "@/app/models/PresupuestoResponse";
import Link from "next/link";

const formatFecha = (fechaIso?: string) => {
  if (!fechaIso) return "—";
  const date = new Date(fechaIso);
  if (Number.isNaN(date.getTime())) {
    return fechaIso.split("T")[0];
  }
  return new Intl.DateTimeFormat("es-CL", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

export default function PresupuestosPage() {
  const router = useRouter();
  const [presupuestos, setPresupuestos] = useState<PresupuestoResponse[]>([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    const cargarPresupuestos = async () => {
      try {
        const data = await getPresupuestos();
        setPresupuestos(Array.isArray(data) ? data : []);
      } finally {
        setLoading(false);
      }
    };
    cargarPresupuestos();
  }, []);

  const ordenados = [...presupuestos].reverse();

  return (
    <div>
      <Upbar />
      <main className={styles.page}>
        <section className={styles.sheet}>
          <header className={styles.header}>
            <div className={styles.titleGroup}>
              <h1 className={styles.title}>Presupuestos</h1>
              {!loading && (
                <span className={styles.count}>
                  {ordenados.length}{" "}
                  {ordenados.length === 1 ? "documento" : "documentos"}
                </span>
              )}
            </div>
            <Link
              href="/presupuesto/crear_presupuesto"
              className={styles.newBtn}
            >
              + Nuevo presupuesto
            </Link>
          </header>

          {loading ? (
            <div className={styles.emptyState}>Cargando presupuestos...</div>
          ) : ordenados.length === 0 ? (
            <div className={styles.emptyState}>
              Todavía no hay presupuestos guardados.
            </div>
          ) : (
            <>
              <div className={styles.tableHeader}>
                <span>Documento</span>
                <span>Fecha de emisión</span>
                <span className={styles.alignRight}>Acciones</span>
              </div>

              <div className={styles.list}>
                {ordenados.map((p) => (
                  <div className={styles.row} key={p.id}>
                    <div className={styles.docInfo}>
                      <p className={styles.docName}>{p.nombre}</p>
                      {p.nombre_cliente && (
                        <p className={styles.docClient}>{p.nombre_cliente}</p>
                      )}
                    </div>

                    <p className={styles.docDate}>
                      {formatFecha(p.fecha_emision)}
                    </p>

                    <div className={styles.actions}>
                      <Link
                        className={styles.editBtn}
                        href={`/presupuesto/editar?id=${encodeURIComponent(String(p.id))}`}
                      >
                        Editar
                      </Link>
                      <button
                        type="button"
                        className={styles.pdfBtn}
                        onClick={() => {
                          descargarPDF(p.id, p.nombre);
                        }}
                      >
                        Descargar PDF
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
