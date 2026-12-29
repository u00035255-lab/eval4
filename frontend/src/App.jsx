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
    <div>
      <h1>Gestión de Usuarios</h1>

      {mensaje && <p>{mensaje}</p>}
      {error && <p>{error}</p>}

      <form onSubmit={handleSubmit}>
        <input type="hidden" name="id" value={form.id ?? ""} />
        <input type="text" name="nombre" placeholder="Nombre" value={form.nombre} onChange={handleChange} required />
        <input type="text" name="apePaterno" placeholder="Apellido paterno" value={form.apePaterno} onChange={handleChange} required />
        <input type="text" name="apeMaterno" placeholder="Apellido materno" value={form.apeMaterno} onChange={handleChange} />
        <input type="text" name="user" placeholder="Usuario" value={form.user} onChange={handleChange} required />
        <input
          type="password"
          name="password"
          placeholder={form.id === null ? "Contraseña" : "Nueva contraseña (opcional)"}
          value={form.password}
          onChange={handleChange}
          required={form.id === null}
        />
        <select name="estado" value={form.estado} onChange={handleChange}>
          <option value={1}>Activo</option>
          <option value={0}>Inactivo</option>
        </select>
        <button type="submit">{form.id === null ? "Agregar" : "Actualizar"}</button>
        {form.id !== null && (
          <button type="button" onClick={() => setForm(formInicial)}>Cancelar</button>
        )}
      </form>

      <table border="1" cellPadding="8">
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
              <td>{Number(u.estado) === 1 ? "Activo" : "Inactivo"}</td>
              <td>
                <button type="button" onClick={() => handleEditar(u)}>Editar</button>{" "}
                <button type="button" onClick={() => handleEliminar(u.id)}>Eliminar</button>
              </td>
            </tr>
          ))}
          {usuarios.length === 0 && (
            <tr>
              <td colSpan="7" align="center">No hay usuarios registrados</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
