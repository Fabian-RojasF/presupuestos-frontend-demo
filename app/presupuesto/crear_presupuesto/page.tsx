"use client";

import { useRouter } from "next/navigation";
import Upbar from "../../components/Upbar/Upbar";
import { useEffect, useState } from "react";
import { sessionValidator } from "../../lib/auth";
import CrearPresupuesto from "@/app/api/post_presupuestos";
import { Presupuesto } from "@/app/models/Presupuesto";
import { PresupuestoResponse } from "@/app/models/PresupuestoResponse";
import { Materiales } from "@/app/models/Presupuesto";
import { ManoDeObra } from "@/app/models/Presupuesto";
import { descargarPDF } from "@/app/api/get_pdf";
import styles from "./crear.module.css";

export default function crearPresupuesto() {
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

  const materiales_vacio: Materiales = {
    material: "",
    precio: 0,
    cantidad: 0,
    unidad: "",
    total: 0,
  };

  const mano_obra_vacio: ManoDeObra = {
    descripcion: "",
    precio: 0,
    cantidad: 0,
    unidad: "",
    total: 0,
  };

  let mano_obra: ManoDeObra[] = [];
  mano_obra.push(mano_obra_vacio);

  let materiales_empty: Materiales[] = [];
  materiales_empty.push(materiales_vacio);

  const presupuesto_vacio: Presupuesto = {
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
    materiales: materiales_empty,
    mano_de_obra: mano_obra,
  };

  const presupuesto_vacio_final: PresupuestoResponse = {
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
    materiales: materiales_empty,
    mano_de_obra: mano_obra,
  };

  const [PresupuestoFinal, setPresupuestoFinal] = useState<PresupuestoResponse>(
    presupuesto_vacio_final,
  );

  const [Presupuesto, setPresupuesto] =
    useState<Presupuesto>(presupuesto_vacio);

  const [CreateOK, setCreateOK] = useState(false);

  const actualizarPresupuesto = <K extends keyof Presupuesto>(
    campo: K,
    valor: Presupuesto[K],
  ) => {
    setPresupuesto((prev) => ({
      ...prev,
      [campo]: valor,
    }));
  };

  const actualizarMaterial = <K extends keyof Materiales>(
    index: number,
    campo: K,
    valor: Materiales[K],
  ) => {
    setPresupuesto((prev) => {
      const nuevosMateriales = [...prev.materiales];
      nuevosMateriales[index] = {
        ...nuevosMateriales[index],
        [campo]: valor,
      };

      return {
        ...prev,
        materiales: nuevosMateriales,
      };
    });
  };

  const agregarMaterial = () => {
    setPresupuesto((prev) => ({
      ...prev,
      materiales: [...prev.materiales, materiales_vacio],
    }));
  };

  const actualizarManoDeObra = <K extends keyof ManoDeObra>(
    index: number,
    campo: K,
    valor: ManoDeObra[K],
  ) => {
    setPresupuesto((prev) => {
      const nuevasLineas = [...prev.mano_de_obra];
      nuevasLineas[index] = {
        ...nuevasLineas[index],
        [campo]: valor,
      };

      return {
        ...prev,
        mano_de_obra: nuevasLineas,
      };
    });
  };

  const agregarManoDeObra = () => {
    setPresupuesto((prev) => ({
      ...prev,
      mano_de_obra: [...prev.mano_de_obra, mano_obra_vacio],
    }));
  };

  const eliminarMaterial = (index: number) => {
    setPresupuesto((prev) => ({
      ...prev,
      materiales: prev.materiales.filter((_, i) => i !== index),
    }));
  };

  const eliminarManoObra = (index: number) => {
    setPresupuesto((prev) => ({
      ...prev,
      mano_de_obra: prev.mano_de_obra.filter((_, i) => i !== index),
    }));
  };

  const construir_presupuesto = (Presupuesto: Presupuesto) => {
    let materiales: Materiales[] = [];
    let mano_obras: ManoDeObra[] = [];
    let copia_material: Materiales;
    let copia_mano_obra: ManoDeObra;

    let sub_total_materiales = 0;
    let sub_total_mano_obra = 0;

    Presupuesto.materiales.forEach((material) => {
      copia_material = {
        material: material.material,
        precio: material.precio,
        cantidad: material.cantidad,
        unidad: material.unidad,
        total: material.cantidad * material.precio,
      };

      sub_total_materiales =
        sub_total_materiales + material.cantidad * material.precio;
      materiales.push(copia_material);
    });

    Presupuesto.mano_de_obra.forEach((mano_obra) => {
      copia_mano_obra = {
        descripcion: mano_obra.descripcion,
        precio: mano_obra.precio,
        cantidad: mano_obra.cantidad,
        unidad: mano_obra.unidad,
        total: mano_obra.precio * mano_obra.cantidad,
      };

      sub_total_mano_obra =
        sub_total_mano_obra + mano_obra.precio * mano_obra.cantidad;
      mano_obras.push(copia_mano_obra);
    });

    const sub_total = sub_total_mano_obra + sub_total_materiales;
    const iva = Math.round(sub_total * 0.19);
    const total = sub_total + iva;

    let nuevo_presupuesto: Presupuesto = {
      pdf_id: "A0_Test",
      nombre: Presupuesto.nombre,
      fecha_emision: new Date().toISOString().split("Z")[0],
      nombre_cliente: Presupuesto.nombre_cliente,
      direccion_cliente: Presupuesto.direccion_cliente,
      telefono_cliente: Presupuesto.telefono_cliente,
      sub_total: sub_total,
      consideraciones: Presupuesto.consideraciones,
      iva: iva,
      total: total,
      materiales: materiales,
      mano_de_obra: mano_obras,
    };
    return nuevo_presupuesto;
  };

  const totalsito = () => {
    let sub_total1 = 0;
    Presupuesto.materiales.forEach(
      (material) =>
        (sub_total1 = sub_total1 + material.cantidad * material.precio),
    );

    let sub_total2 = 0;
    Presupuesto.mano_de_obra.forEach(
      (manoObra) =>
        (sub_total2 = sub_total2 + manoObra.cantidad * manoObra.precio),
    );

    return sub_total1 + sub_total2;
  };

  const subirPresupuesto = async (e: React.FormEvent) => {
    e.preventDefault();
    const presupuesto = construir_presupuesto(Presupuesto);
    const response = await CrearPresupuesto(presupuesto);
    if (!response) {
      console.log(presupuesto);
      alert("Ha ocurrido un error al enviar el presupuesto!");
    } else {
      setPresupuestoFinal(response);
      setPresupuesto(presupuesto_vacio);
      setCreateOK(true);
    }
  };

  return (
    <div>
      <Upbar></Upbar>
      <div className={styles.spacer}></div>
      <div className={styles.formcont}>
        <div>
          <h1 className={styles.titulos}>Crear Presupuesto: </h1>
        </div>
        <form onSubmit={subirPresupuesto} className={styles.formcont}>
          <div className={styles.contenedorsito}>
            <div className={styles.combinacion}>
              <label className={styles.labelsito}>Nombre presupuesto: </label>
              <input
                type='text'
                className={styles.inputsito}
                value={Presupuesto.nombre}
                onChange={(e) => {
                  actualizarPresupuesto("nombre", e.target.value);
                }}
                required
              ></input>
            </div>
            <div className={styles.combinacion}>
              <label className={styles.labelsito}>Nombre cliente: </label>
              <input
                type='text'
                className={styles.inputsito}
                id='nombre_cliente'
                value={Presupuesto.nombre_cliente}
                maxLength={28}
                onChange={(e) => {
                  actualizarPresupuesto("nombre_cliente", e.target.value);
                }}
                required
              ></input>
            </div>
            <div className={styles.combinacion}>
              <label className={styles.labelsito}>Direccion cliente: </label>
              <input
                type='text'
                className={styles.inputsito}
                id='direccion_cliente'
                value={Presupuesto.direccion_cliente}
                maxLength={38}
                onChange={(e) => {
                  actualizarPresupuesto("direccion_cliente", e.target.value);
                }}
              ></input>
            </div>
            <div className={styles.combinacion}>
              <label className={styles.labelsito}>Telefono cliente: </label>
              <input
                type='text'
                className={styles.inputsito}
                id='telefono_cliente'
                value={Presupuesto.telefono_cliente}
                maxLength={14}
                onChange={(e) => {
                  actualizarPresupuesto("telefono_cliente", e.target.value);
                }}
              ></input>
            </div>
          </div>
          <h2>Materiales: </h2>
          {Presupuesto.materiales.map((material, index) => (
            <div className={styles.matcont} key={index}>
              <div className={styles.combinacion}>
                <label className={styles.labelsito}>Nombre: </label>
                <input
                  type='text'
                  className={styles.inputsito}
                  value={material.material}
                  onChange={(e) => {
                    actualizarMaterial(index, "material", e.target.value);
                  }}
                  required
                ></input>
              </div>
              <div className={styles.combinacion}>
                <label className={styles.labelsito}>Precio:</label>
                <input
                  type='number'
                  value={material.precio || ""}
                  className={styles.inputsitoPrecio}
                  onChange={(e) => {
                    actualizarMaterial(index, "precio", Number(e.target.value));
                  }}
                  required
                ></input>
              </div>
              <div className={styles.combinacion}>
                <label className={styles.labelsito}>Cantidad:</label>
                <input
                  type='number'
                  className={styles.inputsitoCantidad}
                  value={material.cantidad || ""}
                  onChange={(e) => {
                    actualizarMaterial(
                      index,
                      "cantidad",
                      Number(e.target.value),
                    );
                  }}
                  required
                ></input>
              </div>
              <div className={styles.combinacion}>
                <label className={styles.labelsito}>Unidad:</label>
                <input
                  type='text'
                  className={styles.inputsitoUnidad}
                  value={material.unidad}
                  onChange={(e) => {
                    actualizarMaterial(index, "unidad", e.target.value);
                  }}
                  required
                ></input>
              </div>

              <p className='inputsito'>
                Total = ${material.cantidad * material.precio}
              </p>
              {index > 0 && (
                <button
                  className={styles.cross}
                  type='button'
                  onClick={() => eliminarMaterial(index)}
                >
                  ✖
                </button>
              )}
            </div>
          ))}
          <button
            className={styles.plus}
            type='button'
            onClick={agregarMaterial}
          >
            ✚ Agregar linea detalle
          </button>
          <h2>Mano de Obra: </h2>
          {Presupuesto.mano_de_obra.map((manoObra, index) => (
            <div className={styles.matcont} key={index}>
              <div className={styles.combinacion}>
                <label className={styles.labelsito}>Descripcion: </label>
                <input
                  className={styles.inputsito}
                  type='text'
                  value={manoObra.descripcion}
                  onChange={(e) => {
                    actualizarManoDeObra(index, "descripcion", e.target.value);
                  }}
                  required
                ></input>
              </div>
              <div className={styles.combinacion}>
                <label className={styles.labelsito}>Precio: </label>
                <input
                  className={styles.inputsitoPrecio}
                  value={manoObra.precio || ""}
                  type='number'
                  onChange={(e) => {
                    actualizarManoDeObra(
                      index,
                      "precio",
                      Number(e.target.value),
                    );
                  }}
                  required
                ></input>
              </div>
              <div className={styles.combinacion}>
                <label className={styles.labelsito}>Cantidad: </label>
                <input
                  className={styles.inputsitoCantidad}
                  type='number'
                  value={manoObra.cantidad || ""}
                  onChange={(e) => {
                    actualizarManoDeObra(
                      index,
                      "cantidad",
                      Number(e.target.value),
                    );
                  }}
                  required
                ></input>
              </div>
              <div className={styles.combinacion}>
                <label className={styles.labelsito}>Unidad: </label>
                <input
                  className={styles.inputsitoUnidad}
                  type='text'
                  value={manoObra.unidad}
                  onChange={(e) => {
                    actualizarManoDeObra(index, "unidad", e.target.value);
                  }}
                  required
                ></input>
              </div>
              <p>Total: ${manoObra.cantidad * manoObra.precio}</p>

              {index > 0 && (
                <button
                  className={styles.cross}
                  type='button'
                  onClick={() => eliminarManoObra(index)}
                >
                  ✖
                </button>
              )}
            </div>
          ))}
          <button
            className={styles.plus}
            type='button'
            onClick={agregarManoDeObra}
          >
            ✚ Agregar linea detalle
          </button>
          <div className={styles.combinacionC}>
            <div>
              <div className={styles.combinacion}>
                <label className={styles.labelsito}>Consideraciones: </label>
                <input
                  className={styles.inputsitoC}
                  type='text'
                  value={Presupuesto.consideraciones}
                  onChange={(e) =>
                    actualizarPresupuesto("consideraciones", e.target.value)
                  }
                ></input>
              </div>
            </div>
          </div>
          <div>
            <div className={styles.total}>
              <p>Subtotal = ${totalsito()}</p>
            </div>
            <div className={styles.total}>
              <p>IVA = ${Math.round(totalsito() * 0.19)}</p>
            </div>
            <div className={styles.total}>
              <p>Total = ${Math.round(totalsito() * 1.19)}</p>
            </div>
          </div>
          <div className={styles.enviarBoton}>
            <input className={styles.descargar} type='submit'></input>
          </div>
        </form>
      </div>
      {CreateOK && (
        <div className={styles.padre}>
          <div className={styles.checkCont}>
            <div className={styles.check}>
              <img src='/green-check.png' />
            </div>
            <div className={styles.check}>
              <p>Presupuesto creado exitosamente!</p>
            </div>
            <div className={styles.check}>
              <button
                className={styles.buttons}
                onClick={() =>
                  descargarPDF(PresupuestoFinal.id, PresupuestoFinal.nombre)
                }
              >
                Descargar Presupuesto
              </button>
            </div>
            <div className={styles.check}>
              <button
                className={styles.buttons}
                onClick={() => setCreateOK(false)}
              >
                Salir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
