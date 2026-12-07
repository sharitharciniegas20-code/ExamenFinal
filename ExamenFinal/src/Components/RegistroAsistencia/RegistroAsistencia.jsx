import { useState } from "react";
import { collection, addDoc, getDocs, serverTimestamp } from "firebase/firestore";
import { db } from "../../Firebase/config";
import "./RegistroAsistencia.css";

const FORM_INICIAL = {
  estudiante: "",
  semestre: "",
};

const SEMESTRES_RAPIDOS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];

function RegistroAsistencia({ materiaSeleccionada }) {
  const [form, setForm] = useState(FORM_INICIAL);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [registrosRecientes, setRegistrosRecientes] = useState([]);
  const [mostrarHistorial, setMostrarHistorial] = useState(false);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);

  if (!materiaSeleccionada) {
    return (
      <div className="bloque-espera">
        <span className="icono-espera">✦</span>
        <p>
          Selecciona una materia y su monitor arriba para desbloquear el formulario de asistencia.
        </p>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const seleccionarSemestreRapido = (sem) => {
    setForm((prev) => ({ ...prev, semestre: sem }));
  };

  const handleLimpiar = () => {
    setForm(FORM_INICIAL);
    setError("");
    setMensaje("");
  };

  const cargarAsistencias = async () => {
    try {
      setCargandoHistorial(true);
      setError("");
      const snap = await getDocs(collection(db, "asistencia"));
      const docs = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      setRegistrosRecientes(docs);
      setMostrarHistorial(true);
    } catch (err) {
      console.error(err);
      setError("No se pudieron consultar los registros de asistencia.");
    } finally {
      setCargandoHistorial(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje("");
    setError("");

    if (!form.estudiante.trim() || !form.semestre.trim()) {
      setError("Completa el nombre del estudiante y el semestre.");
      return;
    }

    const nuevoRegistro = {
      asignatura: materiaSeleccionada.asignatura,
      monitor: materiaSeleccionada.monitor,
      estudiante: form.estudiante.trim(),
      semestre: form.semestre.trim(),
      fechaRegistro: serverTimestamp(),
    };

    try {
      setGuardando(true);
      const docRef = await addDoc(collection(db, "asistencia"), nuevoRegistro);

      setRegistrosRecientes((prev) => [
        { id: docRef.id, ...nuevoRegistro, localHora: new Date().toLocaleTimeString() },
        ...prev,
      ]);

      setForm(FORM_INICIAL);
      setMensaje(`¡Asistencia guardada para ${nuevoRegistro.estudiante}!`);
    } catch (err) {
      console.error(err);
      setError("Error al guardar en la colección asistencia de Firestore.");
    } finally {
      setGuardando(false);
    }
  };

  const filtradosPorMateria = registrosRecientes.filter(
    (item) => item.asignatura === materiaSeleccionada.asignatura
  );

  return (
    <section className="registro-card">
      <div className="registro-top">
        <div>
          <span className="badge-paso2">PASO 2 • REGISTRO EN FIREBASE</span>
          <h2>Registrar asistencia</h2>
          <p className="sub-contexto">
            Materia: <strong>{materiaSeleccionada.asignatura}</strong> • Monitor:{" "}
            <strong>{materiaSeleccionada.monitor}</strong>
          </p>
        </div>

        <button
          type="button"
          className="btn-ver-lista"
          onClick={() => {
            if (!mostrarHistorial) {
              cargarAsistencias();
            } else {
              setMostrarHistorial(false);
            }
          }}
        >
          {cargandoHistorial
            ? "Cargando..."
            : mostrarHistorial
            ? "Ocultar lista"
            : "Ver asistencias"}
        </button>
      </div>

      {error && <div className="msg-error">{error}</div>}
      {mensaje && (
        <div className="msg-exito">
          <span>{mensaje}</span>
          <button type="button" className="btn-cerrar-msg" onClick={() => setMensaje("")}>
            ✕
          </button>
        </div>
      )}

      <form className="form-asistencia" onSubmit={handleSubmit}>
        <div className="grupo-input">
          <label htmlFor="estudiante">Nombre del estudiante</label>
          <input
            id="estudiante"
            type="text"
            name="estudiante"
            placeholder="Ej. Valentina Rojas"
            value={form.estudiante}
            onChange={handleChange}
          />
        </div>

        <div className="grupo-input">
          <label htmlFor="semestre">Semestre</label>
          <input
            id="semestre"
            type="text"
            name="semestre"
            placeholder="Ej. 5"
            value={form.semestre}
            onChange={handleChange}
          />

          <div className="chips-semestre">
            {SEMESTRES_RAPIDOS.map((sem) => (
              <button
                key={sem}
                type="button"
                className={`chip-sem ${form.semestre === sem ? "activo" : ""}`}
                onClick={() => seleccionarSemestreRapido(sem)}
              >
                {sem}°
              </button>
            ))}
          </div>
        </div>

        <div className="acciones-form">
          <button type="submit" className="btn-guardar" disabled={guardando}>
            {guardando ? "Guardando..." : "✦ Registrar asistencia"}
          </button>

          <button type="button" className="btn-secundario" onClick={handleLimpiar}>
            Limpiar
          </button>
        </div>
      </form>

      {(mostrarHistorial || registrosRecientes.length > 0) && (
        <div className="historial-box">
          <div className="historial-header">
            <h3>
              Asistencias en {materiaSeleccionada.asignatura} ({filtradosPorMateria.length})
            </h3>
            <button
              type="button"
              className="btn-mini"
              onClick={cargarAsistencias}
              disabled={cargandoHistorial}
            >
              ↻ Sincronizar
            </button>
          </div>

          {filtradosPorMateria.length === 0 ? (
            <p className="texto-vacio">Aún no hay asistencias registradas para esta materia.</p>
          ) : (
            <ul className="lista-asistencias">
              {filtradosPorMateria.map((reg) => (
                <li key={reg.id} className="item-asistencia">
                  <div>
                    <strong>{reg.estudiante}</strong>
                    <span> • Semestre {reg.semestre}</span>
                  </div>
                  <small>Monitor: {reg.monitor}</small>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

export default RegistroAsistencia;