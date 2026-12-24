
   export interface Materiales {
    material: string;
    precio: number;
    cantidad: number;
    total: number;
  }

  export interface ManoDeObra {
    descripcion: string;
    precio: number;
    cantidad: number;
    unidad: string;
    total: number;
  }

  export interface Trabajo {
    name: string;
    total: number;
    materiales: Materiales[];
    mano_de_obra: ManoDeObra[];
  }

  export interface PresupuestoResponse {
    id: number;
    pdf_id: string;
    nombre: string;
    fecha_emision: string;
    nombre_cliente: string;
    direccion_cliente:string;
    telefono_cliente: string;
    consideraciones: string,
    sub_total: number;
    iva: number;
    total: number;
    trabajos: Trabajo[];
  }



