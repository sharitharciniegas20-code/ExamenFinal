import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../Firebase/config";
import "./SelectorMonitor.css";

function SelectorMonitor({ materiaSeleccionada, onSelectMateria }) {
  const [materias, setMaterias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const cargarMaterias = async () => {
      try {
        setError("");
        setLoading(true);
        const materiasRef = collection(db, "materias");
        const snapshot = await getDocs(materiasRef);
        const lista = snapshot.docs.map((documento) => ({
          id: documento.id,
          ...documento.data(),
        }));
        setMaterias(lista);
      } catch (err) {
        console.error(err);
        setError("No se pudieron cargar las materias desde Firestore.");
      } finally {
        setLoading(false);
      }
    };

    cargarMaterias();
  }, [reloadTick]);

  const handleSelectChange = (e) => {
    const idElegido = e.target.value;
    const encontrada = materias.find((item) => item.id === idElegido) || null;
    onSelectMateria(encontrada);
  };

  return (
    <div className="selector-card">
      <div className="selector-header">
        <div>
          <span className="badge-step">PASO 1 • CONSULTA EN FIREBASE</span>
          <h2>Elige la sesión de refuerzo</h2>
        </div>

        <button
          type="button"
          className="btn-refresh"
          onClick={() => setReloadTick((prev) => prev + 1)}
          title="Actualizar materias desde Firestore"
        >
          ↻ Actualizar
        </button>
      </div>

      {error && <div className="alerta-error">{error}</div>}

      {loading ? (
        <div className="cargando-box">
          <span className="spinner" />
          <span>Consultando colección materias...</span>
        </div>
      ) : materias.length === 0 ? (
        <div className="alerta-vacia">
          No hay documentos en la colección <strong>materias</strong>. Crea al menos uno en Firestore con <code>asignatura</code>, <code>monitor</code> y <code>salon</code>.
        </div>
      ) : (
        <>
          <div className="botones-materias">
            {materias.map((item) => {
              const activa = materiaSeleccionada?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`btn-materia ${activa ? "activa" : ""}`}
                  onClick={() => onSelectMateria(item)}
                >
                  <span className="materia-titulo">{item.asignatura}</span>
                  <span className="materia-sub">Monitor: {item.monitor}</span>
                  {item.salon && <span className="materia-salon">{item.salon}</span>}
                </button>
              );
            })}
          </div>

          <div className="select-alternativo">
            <label htmlFor="select-materia">O selecciona desde la lista:</label>
            <select
              id="select-materia"
              value={materiaSeleccionada?.id || ""}
              onChange={handleSelectChange}
            >
              <option value="">-- Seleccionar materia y monitor --</option>
              {materias.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.asignatura} — {item.monitor} ({item.salon || "Sin salón"})
                </option>
              ))}
            </select>
          </div>
        </>
      )}

      {materiaSeleccionada && (
        <div className="banner-activa">
          <div className="banner-info">
            <span className="dot-live" />
            <div>
              <strong>{materiaSeleccionada.asignatura}</strong>
              <p>
                Monitor: <span>{materiaSeleccionada.monitor}</span>
                {materiaSeleccionada.salon ? ` • Salón: ${materiaSeleccionada.salon}` : ""}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn-limpiar-seleccion"
            onClick={() => onSelectMateria(null)}
          >
            Cambiar
          </button>
        </div>
      )}
    </div>
  );
}

export default SelectorMonitor;