import { useEffect, useState } from "react";

const API_URL = `http://${window.location.hostname}:8081/usuarios.php`;

const formInicial = {
    id: null,
    nombre: "",
    apePaterno: "",
    apeMaterno: "",
    user: "",
    password: "",
    estado: 1,
};

export default function App() {
    const [usuarios, setUsuarios] = useState([]);
    const [form, setForm] = useState(formInicial);
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");

    const cargarUsuarios = async () => {
        try {
            const res = await fetch(API_URL);
            const data = await res.json();
            setUsuarios(Array.isArray(data) ? data : []);
        } catch {
            setError("No se pudo conectar con la API.");
        }
    };

    useEffect(() => {
        cargarUsuarios();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({
            ...form,
            [name]: name === "estado" ? Number(value) : value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensaje("");
        setError("");

        const esEdicion = form.id !== null;
        const method = esEdicion ? "PUT" : "POST";

        try {
            const res = await fetch(API_URL, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Error al guardar.");
                return;
            }

            setMensaje(data.mensaje || "Operación exitosa");
            setForm(formInicial);
            cargarUsuarios();
        } catch {
            setError("Error de red al guardar.");
        }
    };

    const handleEditar = (u) => {
        setMensaje("");
        setError("");
        setForm({
            id: u.id,
            nombre: u.nombre,
            apePaterno: u.apePaterno,
            apeMaterno: u.apeMaterno,
            user: u.user,
            password: "",
            estado: Number(u.estado),
        });
    };

    const handleEliminar = async (id) => {
        if (!window.confirm("¿Eliminar este usuario?")) return;

        setMensaje("");
        setError("");

        try {
            const res = await fetch(`${API_URL}?id=${id}`, {
                method: "DELETE",
            });
            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Error al eliminar.");
                return;
            }

            setMensaje(data.mensaje || "Usuario eliminado");
            cargarUsuarios();
        } catch {
            setError("Error de red al eliminar.");
        }
    };

    return (
        <main className="app-shell">
            <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #f4f1eb; color: #23332f; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
        .app-shell { min-height: 100vh; padding: 48px 24px; }
        .app-content { max-width: 1080px; margin: 0 auto; }
        .page-heading { display: flex; align-items: end; justify-content: space-between; gap: 20px; margin-bottom: 26px; }
        .eyebrow { margin: 0 0 8px; color: #b2623b; font-size: 12px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
        h1 { margin: 0; color: #203c35; font-family: Georgia, "Times New Roman", serif; font-size: clamp(32px, 5vw, 46px); font-weight: 600; letter-spacing: -.04em; }
        .subtitle { margin: 9px 0 0; color: #72807a; font-size: 14px; }
        .card { margin-bottom: 22px; padding: 24px; border: 1px solid #e5e0d6; border-radius: 16px; background: #fffefa; box-shadow: 0 10px 30px #283b3210; }
        .form-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
        .field { display: flex; flex-direction: column; gap: 7px; color: #53645d; font-size: 12px; font-weight: 700; }
        .field input, .field select { width: 100%; min-height: 42px; padding: 10px 12px; border: 1px solid #dcded5; border-radius: 8px; outline: none; background: #fff; color: #263a33; font: inherit; font-size: 14px; transition: border-color .15s, box-shadow .15s; }
        .field input:focus, .field select:focus { border-color: #4e806d; box-shadow: 0 0 0 3px #4e806d20; }
        .form-actions { display: flex; gap: 10px; margin-top: 20px; }
        button { min-height: 38px; padding: 9px 15px; border: 1px solid transparent; border-radius: 8px; background: #315d4f; color: white; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; transition: background .15s, transform .15s; }
        button:hover { background: #244b3e; transform: translateY(-1px); }
        button.secondary { border-color: #d7ddd4; background: transparent; color: #53645d; }
        button.secondary:hover { background: #f2f4ef; }
        button.danger { padding: 7px 10px; background: #fff5f0; color: #a64e35; }
        button.danger:hover { background: #fbe5da; }
        .notice { margin: 0 0 14px; padding: 11px 14px; border-radius: 9px; font-size: 14px; }
        .success { background: #e8f2eb; color: #315d4f; }
        .error { background: #fff0e9; color: #a64e35; }
        .table-card { overflow: hidden; padding: 0; }
        .table-title { padding: 19px 22px; border-bottom: 1px solid #eeeae2; color: #203c35; font-family: Georgia, "Times New Roman", serif; font-size: 20px; }
        .table-wrap { overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; text-align: left; font-size: 13px; }
        th { padding: 12px 16px; background: #f8f6f0; color: #78837c; font-size: 10px; letter-spacing: .09em; text-transform: uppercase; }
        td { padding: 14px 16px; border-top: 1px solid #f0eee8; color: #3f5049; }
        tbody tr:hover { background: #fbfaf6; }
        .status { display: inline-block; padding: 5px 9px; border-radius: 99px; background: #e8f2eb; color: #315d4f; font-size: 11px; font-weight: 700; }
        .status.inactive { background: #f1eee8; color: #7d786e; }
        .empty { padding: 30px; text-align: center; color: #8a928b; }
        @media (max-width: 700px) { .app-shell { padding: 30px 16px; } .form-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .card { padding: 18px; } }
        @media (max-width: 460px) { .form-grid { grid-template-columns: 1fr; } .page-heading { align-items: start; } }
      `}</style>
            <div className="app-content">
                <header className="page-heading">
                    <div><p className="eyebrow">Administración</p><h1>Gestión de usuarios</h1><p className="subtitle">Mantén tu equipo organizado y al día.</p></div>
                </header>

                {mensaje && <p className="notice success">{mensaje}</p>}
                {error && <p className="notice error">{error}</p>}

                <form className="card" onSubmit={handleSubmit}>
                    <input type="hidden" name="id" value={form.id ?? ""} />
                    <div className="form-grid">
                        <label className="field">Nombre<input type="text" name="nombre" placeholder="Ej. Ana" value={form.nombre} onChange={handleChange} required /></label>
                        <label className="field">Apellido paterno<input type="text" name="apePaterno" placeholder="Apellido paterno" value={form.apePaterno} onChange={handleChange} required /></label>
                        <label className="field">Apellido materno<input type="text" name="apeMaterno" placeholder="Apellido materno" value={form.apeMaterno} onChange={handleChange} /></label>
                        <label className="field">Usuario<input type="text" name="user" placeholder="Nombre de usuario" value={form.user} onChange={handleChange} required /></label>
                        <label className="field">Contraseña<input type="password" name="password" placeholder={form.id === null ? "Contraseña" : "Nueva contraseña (opcional)"} value={form.password} onChange={handleChange} required={form.id === null} /></label>
                        <label className="field">Estado<select name="estado" value={form.estado} onChange={handleChange}><option value={1}>Activo</option><option value={0}>Inactivo</option></select></label>
                    </div>
                    <div className="form-actions">
                        <button type="submit">{form.id === null ? "Agregar usuario" : "Guardar cambios"}</button>
                        {form.id !== null && <button className="secondary" type="button" onClick={() => setForm(formInicial)}>Cancelar</button>}
                    </div>
                </form>

                <section className="card table-card">
                    <div className="table-title">Usuarios registrados</div>
                    <div className="table-wrap"><table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Ap. Paterno</th>
                                <th>Ap. Materno</th>
                                <th>Usuario</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {usuarios.map((u) => (
                                <tr key={u.id}>
                                    <td>{u.id}</td>
                                    <td>{u.nombre}</td>
                                    <td>{u.apePaterno}</td>
                                    <td>{u.apeMaterno}</td>
                                    <td>{u.user}</td>
                                    <td><span className={`status ${Number(u.estado) === 1 ? "" : "inactive"}`}>{Number(u.estado) === 1 ? "Activo" : "Inactivo"}</span></td>
                                    <td>
                                        <button type="button" onClick={() => handleEditar(u)}>Editar</button>{" "}
                                        <button className="danger" type="button" onClick={() => handleEliminar(u.id)}>Eliminar</button>
                                    </td>
                                </tr>
                            ))}
                            {usuarios.length === 0 && (
                                <tr>
                                    <td className="empty" colSpan="7">No hay usuarios registrados</td>
                                </tr>
                            )}
                        </tbody>
                    </table></div>
                </section>
            </div>
        </main>
    );
}
