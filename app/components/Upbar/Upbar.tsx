import Link from "next/link";
import styles from "./upbar.module.css";
import { borrar_tokens } from "../../lib/auth";
import { useRouter } from "next/navigation";

export default function Upbar() {
  const router = useRouter();

  const cerrarSesion = () => {
    borrar_tokens();
    router.push("/auth/login");
  };
  return (
    <div>
      <div className={styles.upbarcont}>
        <Link href='/'>
          <h1>Plataforma de Presupuestos</h1>
        </Link>

        <div className={styles.bton}>
          <Link
            className={styles.botoncito}
            href='/presupuesto/crear_presupuesto'
          >
            Crear un Presupuesto
          </Link>
          <Link href='/presupuesto/presupuestos'>
            <button className={styles.botoncito}>Ver presupuestos</button>
          </Link>
          <button className={styles.botoncito} onClick={cerrarSesion}>
            Cerrar Sesion
          </button>
        </div>
      </div>
    </div>
  );
}
