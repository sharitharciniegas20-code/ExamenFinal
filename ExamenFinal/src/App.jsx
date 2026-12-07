import { useState } from "react";
import SelectorMonitor from "./Components/SelectorMonitor/SelectorMonitor";
import RegistroAsistencia from "./Components/RegistroAsistencia/RegistroAsistencia";
import "./App.css";

function App() {
  const [materiaSeleccionada, setMateriaSeleccionada] = useState(null);

  return (
    <main className="app-container">
      <h1>Refuerzos de Programación — Control de Asistencia</h1>

      <SelectorMonitor
        materiaSeleccionada={materiaSeleccionada}
        onSelectMateria={setMateriaSeleccionada}
      />

      <RegistroAsistencia materiaSeleccionada={materiaSeleccionada} />
    </main>
  );
}

export default App;