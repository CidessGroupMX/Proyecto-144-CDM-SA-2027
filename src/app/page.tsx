"use client";

import { FormEvent, useState } from "react";

type Result = { reference: string; status: string };

export default function HomePage() {
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    setError("");
    setResult(null);
    const form = new FormData(formElement);
    const payload = Object.fromEntries(form.entries());

    try {
      const response = await fetch("/api/community-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "No fue posible registrar la solicitud.");
      setResult(data);
      formElement.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell">
      <header className="hero">
        <p className="eyebrow">SALVADOR ALVARADO · REGIÓN DEL ÉVORA</p>
        <h1>Proyecto 144</h1>
        <p className="lead">Una plataforma abierta para escuchar, organizar y dar seguimiento a propuestas comunitarias.</p>
        <p className="notice">Prototipo técnico. No ingreses nombres, teléfonos, domicilios, datos sensibles ni información política. Esta demostración no constituye un canal oficial de atención.</p>
      </header>

      <section className="panel" aria-labelledby="form-title">
        <h2 id="form-title">Registrar una propuesta comunitaria</h2>
        <p className="muted">El registro de demostración no solicita datos personales. La unidad territorial se utilizará únicamente como referencia operativa.</p>
        <form onSubmit={submit}>
          <div className="grid">
            <label>Polígono de referencia
              <input name="polygonCode" required maxLength={32} pattern="[A-Za-z0-9_-]+" placeholder="Ej. P01" />
            </label>
            <label>Unidad de referencia
              <input name="unitCode" required maxLength={32} pattern="[A-Za-z0-9_-]+" placeholder="Ej. U001" />
            </label>
          </div>
          <label>Categoría
            <select name="category" required defaultValue="">
              <option value="" disabled>Selecciona una categoría</option>
              <option value="COMMUNITY_INFRASTRUCTURE">Infraestructura comunitaria</option>
              <option value="PUBLIC_SPACE">Espacios públicos</option>
              <option value="ENVIRONMENT">Medio ambiente</option>
              <option value="ACCESSIBILITY">Accesibilidad</option>
              <option value="COMMUNITY_ACTIVITY">Actividad comunitaria</option>
              <option value="OTHER">Otro</option>
            </select>
          </label>
          <label>Descripción de la propuesta
            <textarea name="description" required minLength={10} maxLength={2000} rows={5} placeholder="Describe la necesidad o propuesta sin incluir datos personales." />
          </label>
          <button disabled={busy}>{busy ? "Registrando…" : "Registrar propuesta de demostración"}</button>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
        {result && <div className="success" role="status"><strong>Registro creado</strong><p>Folio: {result.reference}</p><p>Estado: {result.status}</p></div>}
      </section>
      <footer>Proyecto 144 · Participación voluntaria · Privacidad por diseño</footer>
    </main>
  );
}
