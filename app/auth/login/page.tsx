"use client";
import userLogin from "../../api/login";
import { guardar_tokens } from "../../lib/auth";
import { useRouter } from "next/navigation";
import { Usuario } from "@/app/models/User";
import { Tokens } from "@/app/models/Tokens";
import styles from "./login.module.css";

export default function Login() {
  const router = useRouter();
  const login = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.target as HTMLFormElement);

    const password = data.get("password") as string;
    const username = data.get("username") as string;
    const usuario: Usuario = {
      username: username,
      password: password,
    };
    try {
      const datos: Tokens = await userLogin(usuario);

      if (!datos) {
        alert("Ocurrio un error al iniciar sesion, revise los datos");
        return;
      }
      guardar_tokens(datos);
      router.push("/");
    } catch (error) {
      alert("Error al iniciar sesion, verifique los datos");
    }
  };

  return (
    <div>
      <div className={styles.logincont}>
        <form className={styles.formulario} onSubmit={login}>
          <div className={styles.titulo}>
            <h1>Inicio de sesion</h1>
          </div>
          <div className={styles.user}>
            <label className={styles.inputsito} htmlFor='username'>
              Nombre de usuario:
            </label>
            <input className={styles.labelsito} id='username' name='username' />
          </div>
          <div className={styles.password}>
            <label className={styles.inputsito} htmlFor='password'>
              Contraseña:
            </label>
            <input
              className={styles.labelsito}
              type='password'
              id='password'
              name='password'
            />
          </div>
          <div className={styles.send}>
            <input className={styles.sendbutton} type='submit' />
          </div>
        </form>
      </div>
    </div>
  );
}
