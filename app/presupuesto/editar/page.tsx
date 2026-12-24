"use client";

import getPresupuesto from "../../api/get_presupuesto";
import { useRouter, useSearchParams } from "next/navigation";
import Upbar from "../../components/Upbar/Upbar";
import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { sessionValidator } from "../../lib/auth";
import editarPresupuesto from "@/app/api/editar_pdf";
import {
  ManoDeObra,
  Materiales,
  Presupuesto,
  Trabajo,
} from "@/app/models/Presupuesto";
import { PresupuestoResponse } from "@/app/models/PresupuestoResponse";
import { descargarPDF } from "@/app/api/get_pdf";
import styles from "../crear_presupuesto/crear.module.css";

const formatCurrency = (amount: number) =>
  `$${Math.round(amount).toLocaleString("es-CL")}`;

const formatFecha = (fechaIso?: string) => {
  const date = fechaIso ? new Date(fechaIso) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Intl.DateTimeFormat("es-CL", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(new Date());
  }
  return new Intl.DateTimeFormat("es-CL", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
};

export default function EditarPresupuesto() {
  return (
    <Suspense fallback={null}>
      <EditarPresupuestoContenido />
    </Suspense>
  );
}

function EditarPresupuestoContenido() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  useEffect(() => {
    if (!id || !/^\d+$/.test(id)) {
      router.replace("/presupuesto/presupuestos");
    }
  }, [id, router]);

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

  const crearMaterialVacio = (): Materiales => ({
    material: "",
    precio: 0,
    cantidad: 0,
    total: 0,
  });

  const crearManoObraVacio = (): ManoDeObra => ({
    descripcion: "",
    precio: 0,
    cantidad: 0,
    unidad: "",
    total: 0,
  });

  const crearTrabajoVacio = (): Trabajo => ({
    name: "",
    total: 0,
    materiales: [crearMaterialVacio()],
    mano_de_obra: [crearManoObraVacio()],
  });

  const crearPresupuestoVacio = (): Presupuesto => ({
    pdf_id: "",
    nombre: "",
    fecha_emision: "",
    nombre_cliente: "",
    direccion_cliente: "",
    telefono_cliente: "",
    consideraciones: "",
    sub_total: 0,
    iva: 0,
    total: 0,
    trabajos: [crearTrabajoVacio()],
  });

  const crearPresupuestoResponseVacio = (): PresupuestoResponse => ({
    id: 0,
    pdf_id: "",
    nombre: "",
    fecha_emision: "",
    nombre_cliente: "",
    direccion_cliente: "",
    telefono_cliente: "",
    consideraciones: "",
    sub_total: 0,
    iva: 0,
    total: 0,
    trabajos: [crearTrabajoVacio()],
  });

  const [PresupuestoFinal, setPresupuestoFinal] = useState<PresupuestoResponse>(
    crearPresupuestoResponseVacio(),
  );
  const [Presupuesto, setPresupuesto] = useState<Presupuesto>(
    crearPresupuestoVacio(),
  );
  const [CreateOK, setCreateOK] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id || !/^\d+$/.test(id)) return;

    const cargarPresupuesto = async () => {
      const datos = await getPresupuesto(id);
      if (!datos) {
        console.log("No se encontro el presupuesto");
        return;
      }

      setPresupuesto(datos);
    };
    cargarPresupuesto();
  }, [id]);

  const actualizarPresupuesto = <K extends keyof Presupuesto>(
    campo: K,
    valor: Presupuesto[K],
  ) => {
    setPresupuesto((prev) => ({
      ...prev,
      [campo]: valor,
    }));
  };

  const actualizarTrabajo = <K extends keyof Trabajo>(
    trabajoIndex: number,
    campo: K,
    valor: Trabajo[K],
  ) => {
    setPresupuesto((prev) => {
      const trabajos = [...prev.trabajos];
      trabajos[trabajoIndex] = {
        ...trabajos[trabajoIndex],
        [campo]: valor,
      };

      return {
        ...prev,
        trabajos,
      };
    });
  };

  const actualizarMaterial = <K extends keyof Materiales>(
    trabajoIndex: number,
    index: number,
    campo: K,
    valor: Materiales[K],
  ) => {
    setPresupuesto((prev) => {
      const trabajos = [...prev.trabajos];
      const trabajo = trabajos[trabajoIndex];
      const nuevosMateriales = [...trabajo.materiales];
      nuevosMateriales[index] = {
        ...nuevosMateriales[index],
        [campo]: valor,
      };
      trabajos[trabajoIndex] = {
        ...trabajo,
        materiales: nuevosMateriales,
      };

      return {
        ...prev,
        trabajos,
      };
    });
  };

  const agregarMaterial = (trabajoIndex: number) => {
    setPresupuesto((prev) => {
      const trabajos = [...prev.trabajos];
      const trabajo = trabajos[trabajoIndex];
      trabajos[trabajoIndex] = {
        ...trabajo,
        materiales: [...trabajo.materiales, crearMaterialVacio()],
      };

      return {
        ...prev,
        trabajos,
      };
    });
  };

  const actualizarManoDeObra = <K extends keyof ManoDeObra>(
    trabajoIndex: number,
    index: number,
    campo: K,
    valor: ManoDeObra[K],
  ) => {
    setPresupuesto((prev) => {
      const trabajos = [...prev.trabajos];
      const trabajo = trabajos[trabajoIndex];
      const nuevasLineas = [...trabajo.mano_de_obra];
      nuevasLineas[index] = {
        ...nuevasLineas[index],
        [campo]: valor,
      };
      trabajos[trabajoIndex] = {
        ...trabajo,
        mano_de_obra: nuevasLineas,
      };

      return {
        ...prev,
        trabajos,
      };
    });
  };

  const agregarManoDeObra = (trabajoIndex: number) => {
    setPresupuesto((prev) => {
      const trabajos = [...prev.trabajos];
      const trabajo = trabajos[trabajoIndex];
      trabajos[trabajoIndex] = {
        ...trabajo,
        mano_de_obra: [...trabajo.mano_de_obra, crearManoObraVacio()],
      };

      return {
        ...prev,
        trabajos,
      };
    });
  };

  const eliminarMaterial = (trabajoIndex: number, index: number) => {
    setPresupuesto((prev) => {
      const trabajos = [...prev.trabajos];
      const trabajo = trabajos[trabajoIndex];
      const materiales = trabajo.materiales.filter((_, i) => i !== index);
      trabajos[trabajoIndex] = {
        ...trabajo,
        materiales: materiales.length > 0 ? materiales : [crearMaterialVacio()],
      };

      return {
        ...prev,
        trabajos,
      };
    });
  };

  const eliminarManoObra = (trabajoIndex: number, index: number) => {
    setPresupuesto((prev) => {
      const trabajos = [...prev.trabajos];
      const trabajo = trabajos[trabajoIndex];
      const manoDeObra = trabajo.mano_de_obra.filter((_, i) => i !== index);
      trabajos[trabajoIndex] = {
        ...trabajo,
        mano_de_obra:
          manoDeObra.length > 0 ? manoDeObra : [crearManoObraVacio()],
      };

      return {
        ...prev,
        trabajos,
      };
    });
  };

  const agregarTrabajo = () => {
    setPresupuesto((prev) => ({
      ...prev,
      trabajos: [...prev.trabajos, crearTrabajoVacio()],
    }));
  };

  const eliminarTrabajo = (trabajoIndex: number) => {
    setPresupuesto((prev) => {
      if (prev.trabajos.length <= 1) {
        return prev;
      }

      return {
        ...prev,
        trabajos: prev.trabajos.filter((_, index) => index !== trabajoIndex),
      };
    });
  };

  const construir_presupuesto = (presupuesto: Presupuesto) => {
    let sub_total = 0;

    const trabajos = presupuesto.trabajos.map((trabajo) => {
      let sub_total_materiales = 0;
      let sub_total_mano_obra = 0;

      const materiales = trabajo.materiales.map((material) => {
        const total = material.cantidad * material.precio;
        sub_total_materiales = sub_total_materiales + total;

        return {
          ...material,
          total,
        };
      });

      const mano_de_obra = trabajo.mano_de_obra.map((mano_obra) => {
        const total = mano_obra.precio * mano_obra.cantidad;
        sub_total_mano_obra = sub_total_mano_obra + total;

        return {
          ...mano_obra,
          total,
        };
      });

      const totalTrabajo = sub_total_materiales + sub_total_mano_obra;
      sub_total = sub_total + totalTrabajo;

      return {
        ...trabajo,
        total: totalTrabajo,
        materiales,
        mano_de_obra,
      };
    });

    const iva = Math.round(sub_total * 0.19);
    const total = sub_total + iva;

    const nuevo_presupuesto: Presupuesto = {
      pdf_id: "A0_Test",
      nombre: presupuesto.nombre,
      fecha_emision: new Date().toISOString().split("Z")[0],
      nombre_cliente: presupuesto.nombre_cliente,
      direccion_cliente: presupuesto.direccion_cliente,
      telefono_cliente: presupuesto.telefono_cliente,
      sub_total,
      consideraciones: presupuesto.consideraciones,
      iva,
      total,
      trabajos,
    };
    return nuevo_presupuesto;
  };

  const calcularSubtotal = () => {
    let total = 0;

    Presupuesto.trabajos.forEach((trabajo) => {
      trabajo.materiales.forEach((material) => {
        total = total + material.cantidad * material.precio;
      });

      trabajo.mano_de_obra.forEach((manoObra) => {
        total = total + manoObra.cantidad * manoObra.precio;
      });
    });

    return total;
  };

  const subirPresupuesto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !/^\d+$/.test(id)) return;

    setIsSubmitting(true);
    try {
      const presupuesto = construir_presupuesto(Presupuesto);
      const response = await editarPresupuesto(id, presupuesto);
      if (!response) {
        console.log(presupuesto);
        alert("Ha ocurrido un error al enviar el presupuesto.");
      } else {
        setPresupuestoFinal({
          ...response,
          id: Number(id),
        });
        setCreateOK(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const descargar = async () => {
    await descargarPDF(PresupuestoFinal.id, PresupuestoFinal.nombre);
    setCreateOK(false);
    router.push("/presupuesto/presupuestos");
  };

  const salir = () => {
    setCreateOK(false);
    router.push("/presupuesto/presupuestos");
  };

  const totalTrabajo = (trabajo: Trabajo) => {
    let total = 0;

    trabajo.mano_de_obra.forEach((mano) => {
      total = total + mano.cantidad * mano.precio;
    });

    trabajo.materiales.forEach((material) => {
      total = total + material.cantidad * material.precio;
    });

    return total;
  };

  const totalMaterial = (trabajo: Trabajo) => {
    let total = 0;

    trabajo.materiales.forEach((material) => {
      total = total + material.cantidad * material.precio;
    });

    return total;
  };

  const totalManoObra = (trabajo: Trabajo) => {
    let total = 0;

    trabajo.mano_de_obra.forEach((mano) => {
      total = total + mano.cantidad * mano.precio;
    });

    return total;
  };

  const subtotalGeneral = calcularSubtotal();
  const ivaGeneral = Math.round(subtotalGeneral * 0.19);
  const totalGeneral = subtotalGeneral + ivaGeneral;

  return (
    <div>
      <Upbar />
      <main className={styles.page}>
        <form onSubmit={subirPresupuesto} className={styles.sheet}>
          {/* Encabezado del documento */}
          <header className={styles.docHeader}>
            <div className={styles.docHeaderMain}>
              <label htmlFor="nombre_presupuesto" className={styles.docKind}>
                Editar presupuesto
              </label>
              <input
                id="nombre_presupuesto"
                type="text"
                className={styles.docTitleInput}
                placeholder="Título del presupuesto (ej. Remodelación cocina)"
                value={Presupuesto.nombre}
                onChange={(e) => {
                  actualizarPresupuesto("nombre", e.target.value);
                }}
                required
              />
            </div>
            <div className={styles.docMeta}>
              <span className={styles.docMetaLabel}>Fecha de emisión</span>
              <span className={styles.docMetaValue}>
                {formatFecha(Presupuesto.fecha_emision)}
              </span>
            </div>
          </header>

          {/* Datos del cliente */}
          <section className={styles.clientSection}>
            <h2 className={styles.sectionHeading}>Datos del cliente</h2>
            <div className={styles.clientGrid}>
              <div className={styles.field}>
                <label htmlFor="nombre_cliente" className={styles.fieldLabel}>
                  Cliente
                </label>
                <input
                  id="nombre_cliente"
                  type="text"
                  className={styles.docInput}
                  placeholder="Nombre o razón social"
                  value={Presupuesto.nombre_cliente}
                  maxLength={28}
                  onChange={(e) => {
                    actualizarPresupuesto("nombre_cliente", e.target.value);
                  }}
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="telefono_cliente" className={styles.fieldLabel}>
                  Teléfono
                </label>
                <input
                  id="telefono_cliente"
                  type="text"
                  className={styles.docInput}
                  placeholder="+56 9 0000 0000"
                  value={Presupuesto.telefono_cliente}
                  maxLength={14}
                  onChange={(e) => {
                    actualizarPresupuesto("telefono_cliente", e.target.value);
                  }}
                  required
                />
              </div>

              <div className={`${styles.field} ${styles.clientAddressField}`}>
                <label
                  htmlFor="direccion_cliente"
                  className={styles.fieldLabel}
                >
                  Dirección
                </label>
                <input
                  id="direccion_cliente"
                  type="text"
                  className={styles.docInput}
                  placeholder="Calle, número y comuna"
                  value={Presupuesto.direccion_cliente}
                  maxLength={38}
                  onChange={(e) => {
                    actualizarPresupuesto("direccion_cliente", e.target.value);
                  }}
                  required
                />
              </div>
            </div>
          </section>

          {/* Detalle de trabajos */}
          <div className={styles.trabajosList}>
            {Presupuesto.trabajos.map((trabajo, trabajoIndex) => (
              <section className={styles.trabajoSection} key={trabajoIndex}>
                <div className={styles.trabajoHeader}>
                  <div className={styles.trabajoTitleGroup}>
                    <span className={styles.trabajoBadge}>
                      Trabajo {trabajoIndex + 1}
                    </span>
                    <input
                      type="text"
                      aria-label={`Nombre del trabajo ${trabajoIndex + 1}`}
                      className={styles.trabajoNameInput}
                      placeholder="Nombre de la partida o trabajo"
                      value={trabajo.name}
                      onChange={(e) => {
                        actualizarTrabajo(trabajoIndex, "name", e.target.value);
                      }}
                      required
                    />
                  </div>
                  {Presupuesto.trabajos.length > 1 && (
                    <button
                      className={styles.removeTrabajoBtn}
                      type="button"
                      onClick={() => eliminarTrabajo(trabajoIndex)}
                    >
                      Eliminar trabajo
                    </button>
                  )}
                </div>

                {/* Tabla de Materiales */}
                <div className={styles.subBlock}>
                  <h3 className={styles.subBlockTitle}>Materiales</h3>
                  <div className={styles.tableHeaderMat}>
                    <span>Material</span>
                    <span className={styles.alignRight}>Precio unitario</span>
                    <span className={styles.alignRight}>Cantidad</span>
                    <span className={styles.alignRight}>Subtotal</span>
                    <span />
                  </div>

                  {trabajo.materiales.map((material, index) => (
                    <div
                      className={styles.tableRowMat}
                      key={`${trabajoIndex}-mat-${index}`}
                    >
                      <input
                        type="text"
                        aria-label="Nombre del material"
                        className={styles.cellInput}
                        placeholder="Descripción del material"
                        value={material.material}
                        maxLength={32}
                        onChange={(e) => {
                          actualizarMaterial(
                            trabajoIndex,
                            index,
                            "material",
                            e.target.value,
                          );
                        }}
                        required
                      />

                      <div className={styles.currencyField}>
                        <span className={styles.currencyPrefix}>$</span>
                        <input
                          type="number"
                          min="0"
                          aria-label="Precio del material"
                          placeholder="0"
                          value={material.precio || ""}
                          className={`${styles.cellInput} ${styles.cellInputNumeric}`}
                          onChange={(e) => {
                            actualizarMaterial(
                              trabajoIndex,
                              index,
                              "precio",
                              Number(e.target.value),
                            );
                          }}
                          required
                        />
                      </div>

                      <input
                        type="number"
                        min="0"
                        aria-label="Cantidad de material"
                        placeholder="0"
                        className={`${styles.cellInput} ${styles.cellInputNumeric}`}
                        value={material.cantidad || ""}
                        onChange={(e) => {
                          actualizarMaterial(
                            trabajoIndex,
                            index,
                            "cantidad",
                            Number(e.target.value),
                          );
                        }}
                        required
                      />

                      <span className={styles.cellTotal}>
                        {formatCurrency(material.cantidad * material.precio)}
                      </span>

                      {index > 0 ? (
                        <button
                          className={styles.removeRowBtn}
                          type="button"
                          title="Eliminar material"
                          aria-label="Eliminar material"
                          onClick={() => eliminarMaterial(trabajoIndex, index)}
                        >
                          ×
                        </button>
                      ) : (
                        <span className={styles.rowSlotEmpty} />
                      )}
                    </div>
                  ))}

                  <div className={styles.subBlockFooter}>
                    <button
                      className={styles.addLineBtn}
                      type="button"
                      onClick={() => agregarMaterial(trabajoIndex)}
                    >
                      + Agregar material
                    </button>
                    <div className={styles.subTotalInline}>
                      <span>Subtotal materiales</span>
                      <strong>{formatCurrency(totalMaterial(trabajo))}</strong>
                    </div>
                  </div>
                </div>

                {/* Tabla de Mano de Obra */}
                <div className={styles.subBlock}>
                  <h3 className={styles.subBlockTitle}>Mano de obra</h3>
                  <div className={styles.tableHeaderMo}>
                    <span>Descripción</span>
                    <span className={styles.alignRight}>Precio unitario</span>
                    <span className={styles.alignRight}>Cantidad</span>
                    <span>Unidad</span>
                    <span className={styles.alignRight}>Subtotal</span>
                    <span />
                  </div>

                  {trabajo.mano_de_obra.map((manoObra, index) => (
                    <div
                      className={styles.tableRowMo}
                      key={`${trabajoIndex}-mo-${index}`}
                    >
                      <input
                        type="text"
                        aria-label="Descripción de mano de obra"
                        className={styles.cellInput}
                        placeholder="Descripción de la labor"
                        maxLength={32}
                        value={manoObra.descripcion}
                        onChange={(e) => {
                          actualizarManoDeObra(
                            trabajoIndex,
                            index,
                            "descripcion",
                            e.target.value,
                          );
                        }}
                        required
                      />

                      <div className={styles.currencyField}>
                        <span className={styles.currencyPrefix}>$</span>
                        <input
                          type="number"
                          min="0"
                          aria-label="Precio de mano de obra"
                          placeholder="0"
                          className={`${styles.cellInput} ${styles.cellInputNumeric}`}
                          value={manoObra.precio || ""}
                          onChange={(e) => {
                            actualizarManoDeObra(
                              trabajoIndex,
                              index,
                              "precio",
                              Number(e.target.value),
                            );
                          }}
                          required
                        />
                      </div>

                      <input
                        type="number"
                        min="0"
                        aria-label="Cantidad de mano de obra"
                        placeholder="0"
                        className={`${styles.cellInput} ${styles.cellInputNumeric}`}
                        value={manoObra.cantidad || ""}
                        onChange={(e) => {
                          actualizarManoDeObra(
                            trabajoIndex,
                            index,
                            "cantidad",
                            Number(e.target.value),
                          );
                        }}
                        required
                      />

                      <input
                        type="text"
                        aria-label="Unidad"
                        placeholder="m², hrs, gl"
                        className={styles.cellInput}
                        value={manoObra.unidad}
                        onChange={(e) => {
                          actualizarManoDeObra(
                            trabajoIndex,
                            index,
                            "unidad",
                            e.target.value,
                          );
                        }}
                        required
                      />

                      <span className={styles.cellTotal}>
                        {formatCurrency(manoObra.cantidad * manoObra.precio)}
                      </span>

                      {index > 0 ? (
                        <button
                          className={styles.removeRowBtn}
                          type="button"
                          title="Eliminar mano de obra"
                          aria-label="Eliminar mano de obra"
                          onClick={() => eliminarManoObra(trabajoIndex, index)}
                        >
                          ×
                        </button>
                      ) : (
                        <span className={styles.rowSlotEmpty} />
                      )}
                    </div>
                  ))}

                  <div className={styles.subBlockFooter}>
                    <button
                      className={styles.addLineBtn}
                      type="button"
                      onClick={() => agregarManoDeObra(trabajoIndex)}
                    >
                      + Agregar mano de obra
                    </button>
                    <div className={styles.subTotalInline}>
                      <span>Subtotal mano de obra</span>
                      <strong>{formatCurrency(totalManoObra(trabajo))}</strong>
                    </div>
                  </div>
                </div>

                <div className={styles.trabajoTotalRow}>
                  <span>Total trabajo {trabajoIndex + 1}</span>
                  <strong>{formatCurrency(totalTrabajo(trabajo))}</strong>
                </div>
              </section>
            ))}
          </div>

          <div className={styles.addTrabajoRow}>
            <button
              className={styles.addTrabajoBtn}
              type="button"
              onClick={agregarTrabajo}
            >
              + Agregar otro trabajo
            </button>
          </div>

          {/* Pie del documento: Consideraciones y Resumen */}
          <footer className={styles.docFooter}>
            <div className={styles.field}>
              <label htmlFor="consideraciones" className={styles.sectionHeading}>
                Consideraciones
              </label>
              <textarea
                id="consideraciones"
                className={styles.notesTextarea}
                placeholder="Condiciones de pago, validez de la oferta, plazos de entrega u observaciones..."
                value={Presupuesto.consideraciones}
                onChange={(e) =>
                  actualizarPresupuesto("consideraciones", e.target.value)
                }
                required
              />
            </div>

            <div className={styles.summaryLedger}>
              <div className={styles.summaryRow}>
                <span>Subtotal neto</span>
                <span>{formatCurrency(subtotalGeneral)}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>IVA (19%)</span>
                <span>{formatCurrency(ivaGeneral)}</span>
              </div>
              <div className={styles.summaryGrand}>
                <span>Total</span>
                <span>{formatCurrency(totalGeneral)}</span>
              </div>
            </div>
          </footer>

          <div className={styles.actionsBar}>
            <button
              className={styles.submitBtn}
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Guardando cambios..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </main>

      {CreateOK && (
        <div className={styles.modalBackdrop} role="dialog" aria-modal="true">
          <div className={styles.modalCard}>
            <Image
              src="/green-check.png"
              alt="Presupuesto actualizado"
              width={48}
              height={48}
              className={styles.modalIcon}
            />
            <h2 className={styles.modalTitle}>Presupuesto actualizado</h2>
            <p className={styles.modalSubtitle}>
              Los cambios se guardaron y el documento está listo para
              descargarse en formato PDF.
            </p>
            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.modalPrimaryBtn}
                onClick={descargar}
              >
                Descargar PDF
              </button>
              <button
                type="button"
                className={styles.modalSecondaryBtn}
                onClick={salir}
              >
                Volver a presupuestos
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
