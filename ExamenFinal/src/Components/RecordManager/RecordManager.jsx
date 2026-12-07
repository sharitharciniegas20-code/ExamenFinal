import { useEffect, useState } from "react";
import {
  getAllRecords,
  createRecord,
  updateRecordById,
  deleteRecordById,
} from "../../Services/recordsService";
import "./RecordManager.css";

// Cambia estos campos según lo que pida el enunciado del parcial
const EMPTY_FORM = {
  title: "",
  category: "",
  status: "pendiente",
};

export default function RecordManager() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [records, setRecords] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  async function loadRecords() {
    try {
      setLoading(true);
      setFeedback({ type: "", message: "" });
      const data = await getAllRecords();
      setRecords(data);
    } catch (error) {
      console.error(error);
      setFeedback({
        type: "error",
        message: "Error al leer los datos de Firestore.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRecords();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.title.trim() || !form.category.trim()) {
      setFeedback({
        type: "error",
        message: "Completa los campos obligatorios.",
      });
      return;
    }

    const payload = {
      title: form.title.trim(),
      category: form.category.trim(),
      status: form.status,
    };

    try {
      setSaving(true);
      setFeedback({ type: "", message: "" });

      if (editingId) {
        await updateRecordById(editingId, payload);
        setFeedback({ type: "ok", message: "Registro actualizado." });
      } else {
        await createRecord(payload);
        setFeedback({ type: "ok", message: "Registro creado." });
      }

      resetForm();
      await loadRecords();
    } catch (error) {
      console.error(error);
      setFeedback({
        type: "error",
        message: "No se pudo guardar el registro.",
      });
    } finally {
      setSaving(false);
    }
  }

  function startEdit(record) {
    setEditingId(record.id);
    setForm({
      title: record.title ?? "",
      category: record.category ?? "",
      status: record.status ?? "pendiente",
    });
    setFeedback({ type: "", message: "" });
  }

  async function handleDelete(id) {
    try {
      setFeedback({ type: "", message: "" });
      await deleteRecordById(id);
      setRecords((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) resetForm();
      setFeedback({ type: "ok", message: "Registro eliminado." });
    } catch (error) {
      console.error(error);
      setFeedback({
        type: "error",
        message: "No se pudo eliminar el registro.",
      });
    }
  }

  return (
    <div className="rm-wrapper">
      <h1>{editingId ? "Editar registro" : "Nuevo registro"}</h1>

      {feedback.message && (
        <p className={`rm-alert rm-alert--${feedback.type}`}>
          {feedback.message}
        </p>
      )}

      <form className="rm-form" onSubmit={handleSubmit}>
        <input
          type="text"
          name="title"
          placeholder="Título / Nombre"
          value={form.title}
          onChange={handleChange}
        />

        <input
          type="text"
          name="category"
          placeholder="Categoría / Descripción"
          value={form.category}
          onChange={handleChange}
        />

        <select name="status" value={form.status} onChange={handleChange}>
          <option value="pendiente">Pendiente</option>
          <option value="en_progreso">En progreso</option>
          <option value="completado">Completado</option>
        </select>

        <div className="rm-actions">
          <button type="submit" disabled={saving}>
            {saving ? "Guardando..." : editingId ? "Guardar cambios" : "Crear"}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      <h2>Registros ({records.length})</h2>

      {loading ? (
        <p>Cargando...</p>
      ) : records.length === 0 ? (
        <p>Sin registros aún.</p>
      ) : (
        <ul className="rm-list">
          {records.map((item) => (
            <li key={item.id} className="rm-card">
              <div>
                <strong>{item.title}</strong>
                <p>
                  {item.category} · <span>{item.status}</span>
                </p>
              </div>
              <div className="rm-actions">
                <button type="button" onClick={() => startEdit(item)}>
                  Editar
                </button>
                <button type="button" onClick={() => handleDelete(item.id)}>
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}