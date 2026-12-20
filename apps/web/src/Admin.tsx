import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, LogOut, Plus, Save, Trash2, X } from "lucide-react";
import { api, useData, type Project, type Service } from "./api";
import { categories } from "../../../packages/shared/src/index";
const emptyProject = {
  title: "",
  description: "",
  category: "Construcción",
  status: "En ejecución",
  location: "",
  published: false,
  order: 0,
  images: [],
};
const emptyService = {
  slug: "",
  title: "",
  description: "",
  scope: [],
  benefit: "",
  image: "/images/hero-1280.webp",
  illustrative: true,
  active: false,
};
export function Admin() {
  const client = useQueryClient();
  const me = useData("auth/me");
  const [tab, setTab] = useState("quotes");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [edit, setEdit] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("TODAS");
  const records = useData<any[]>(
    "admin/" + tab,
    !!me.data && tab !== "settings",
  );
  const settings = useData("settings");
  async function action(fn: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await fn();
      await client.invalidateQueries();
      setMessage("Cambios guardados.");
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await action(() =>
      api("/auth/login", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(fd)),
      }),
    );
  }
  if (me.isPending)
    return <div className="admin-login">Comprobando sesión…</div>;
  if (!me.data)
    return (
      <div className="admin-login">
        <Link to="/">← Volver a la web</Link>
        <form onSubmit={login}>
          <span className="eyebrow">Y3 / ACCESO PRIVADO</span>
          <h1>Administración</h1>
          <p>Acceso reservado al equipo autorizado.</p>
          <label>
            Correo
            <input name="email" type="email" required autoComplete="username" />
          </label>
          <label>
            Contraseña
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
            />
          </label>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button className="button" disabled={busy}>
            Entrar <ArrowUpRight size={18} />
          </button>
        </form>
      </div>
    );
  async function save(e: FormEvent) {
    e.preventDefault();
    const payload = { ...edit };
    delete payload.id;
    const ok = await action(() =>
      api("/admin/" + tab + (edit.id ? "/" + edit.id : ""), {
        method: edit.id ? "PUT" : "POST",
        body: JSON.stringify(payload),
      }),
    );
    if (ok) setEdit(null);
  }
  async function upload(files: FileList | null) {
    if (!files) return;
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("photos", f));
    await action(async () => {
      const photos = await api("/admin/uploads", { method: "POST", body: fd });
      setEdit((old: any) =>
        tab === "projects"
          ? { ...old, images: [...old.images, ...photos] }
          : { ...old, image: photos[0]?.url || old.image },
      );
    });
  }
  const rows = Array.isArray(records.data) ? records.data : [];
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Link className="brand" to="/">
          <img src="/logo.svg" alt="Y3" />
          <span>
            Y3 <b>ADMINISTRACIÓN</b>
          </span>
        </Link>
        <nav>
          {[
            ["quotes", "Solicitudes"],
            ["projects", "Proyectos"],
            ["services", "Servicios"],
            ["settings", "Configuración"],
          ].map(([key, title]) => (
            <button
              key={key}
              className={tab === key ? "active" : ""}
              onClick={() => {
                setTab(key);
                setEdit(null);
                setMessage("");
                setError("");
              }}
            >
              {title}
            </button>
          ))}
        </nav>
        <Link to="/">
          Ver página web <ArrowUpRight size={16} />
        </Link>
        <button
          onClick={() =>
            action(async () => {
              await api("/auth/logout", { method: "POST" });
              client.setQueryData(["auth/me"], null);
            })
          }
        >
          <LogOut size={16} /> Cerrar sesión
        </button>
      </aside>
      <main className="admin-main">
        <span className="eyebrow">PANEL PRIVADO / Y3</span>
        <h1>
          {
            (
              {
                quotes: "Solicitudes de presupuesto",
                projects: "Proyectos",
                services: "Servicios",
                settings: "Configuración",
              } as Record<string, string>
            )[tab]
          }
        </h1>
        {message && (
          <p className="success-message" role="status">
            {message}
          </p>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {tab === "quotes" && (
          <>
            <div className="admin-toolbar">
              <span>{rows.length} solicitudes</span>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                aria-label="Filtrar solicitudes"
              >
                {["TODAS", "PENDIENTE", "CONTACTADA", "CERRADA"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>
            {rows
              .filter((q) => filter === "TODAS" || q.status === filter)
              .map((q) => (
                <article className="quote-card" key={q.id}>
                  <div className="section-head">
                    <div>
                      <span className="eyebrow">
                        {new Date(q.createdAt).toLocaleDateString("es-ES")} ·{" "}
                        {q.municipality}
                      </span>
                      <h3>{q.name}</h3>
                    </div>
                    <select
                      aria-label={"Estado de " + q.name}
                      value={q.status}
                      onChange={(e) =>
                        action(() =>
                          api("/admin/quotes/" + q.id, {
                            method: "PATCH",
                            body: JSON.stringify({ status: e.target.value }),
                          }),
                        )
                      }
                    >
                      {["PENDIENTE", "CONTACTADA", "CERRADA"].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </div>
                  <p>
                    <b>{q.service}</b>
                  </p>
                  <p className="prewrap">{q.description}</p>
                  <p>
                    <a href={"tel:" + q.phone}>{q.phone}</a> ·{" "}
                    <a href={"mailto:" + q.email}>{q.email}</a>
                  </p>
                  <div className="admin-photos">
                    {q.photos.map((n: string) => (
                      <a
                        key={n}
                        href={"/api/admin/photos/" + n}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <img
                          src={"/api/admin/photos/" + n}
                          alt="Foto adjunta a la solicitud"
                        />
                      </a>
                    ))}
                  </div>
                  <small>
                    Consentimiento: {q.consentVersion} · Ref. {q.id}
                  </small>
                  <button
                    className="danger"
                    onClick={() => {
                      if (
                        confirm(
                          "¿Eliminar definitivamente esta solicitud y sus fotos?",
                        )
                      )
                        action(() =>
                          api("/admin/quotes/" + q.id, { method: "DELETE" }),
                        );
                    }}
                  >
                    <Trash2 size={16} /> Eliminar datos
                  </button>
                </article>
              ))}
            {!rows.length && (
              <div className="empty">
                Aún no hay solicitudes. Prueba el formulario de contacto con
                datos ficticios.
              </div>
            )}
          </>
        )}
        {["projects", "services"].includes(tab) && (
          <>
            <button
              className="button"
              onClick={() =>
                setEdit(
                  tab === "projects"
                    ? { ...emptyProject, images: [] }
                    : { ...emptyService, scope: [] },
                )
              }
            >
              <Plus size={18} /> Añadir{" "}
              {tab === "projects" ? "proyecto" : "servicio"}
            </button>
            <div className="admin-list">
              {rows.map((r: Project | Service) => (
                <article key={r.id}>
                  <img
                    src={"images" in r ? r.images[0]?.url : r.image}
                    alt=""
                  />
                  <div>
                    <h3>{r.title}</h3>
                    <span>
                      {("published" in r ? r.published : r.active)
                        ? "Visible"
                        : "Oculto"}
                    </span>
                    {"order" in r && <small> · Orden: {r.order}</small>}
                  </div>
                  <button onClick={() => setEdit(structuredClone(r))}>
                    Editar
                  </button>
                  <button
                    className="danger"
                    aria-label={"Eliminar " + r.title}
                    onClick={() => {
                      if (confirm("¿Eliminar " + r.title + "?"))
                        action(() =>
                          api("/admin/" + tab + "/" + r.id, {
                            method: "DELETE",
                          }),
                        );
                    }}
                  >
                    <Trash2 size={18} />
                  </button>
                </article>
              ))}
            </div>
          </>
        )}
        {tab === "settings" && settings.data && (
          <form
            className="settings-form"
            key={settings.data.heroTitle}
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              action(() =>
                api("/admin/settings", {
                  method: "PUT",
                  body: JSON.stringify(Object.fromEntries(fd)),
                }),
              );
            }}
          >
            {[
              ["phone", "Teléfono público"],
              ["whatsapp", "WhatsApp (dígitos con prefijo internacional)"],
              ["email", "Correo público confirmado (opcional)"],
              ["heroTitle", "Titular principal"],
              ["heroSubtitle", "Subtítulo"],
              ["privacyText", "Privacidad — validar antes de publicar"],
              ["legalText", "Aviso legal — validar antes de publicar"],
            ].map(([name, label]) => (
              <label key={name}>
                {label}
                {name.endsWith("Text") || name === "heroSubtitle" ? (
                  <textarea
                    name={name}
                    rows={6}
                    defaultValue={settings.data[name]}
                  />
                ) : (
                  <input name={name} defaultValue={settings.data[name]} />
                )}
              </label>
            ))}
            <button className="button" disabled={busy}>
              <Save size={18} /> Guardar configuración
            </button>
          </form>
        )}
        {edit && (
          <div className="editor-overlay">
            <section
              className="editor"
              role="dialog"
              aria-modal="true"
              aria-label="Editar contenido"
            >
              <div className="section-head">
                <h2>
                  {edit.id ? "Editar" : "Crear"}{" "}
                  {tab === "projects" ? "proyecto" : "servicio"}
                </h2>
                <button
                  onClick={() => setEdit(null)}
                  aria-label="Cerrar editor"
                >
                  <X />
                </button>
              </div>
              <form onSubmit={save}>
                <label>
                  Título
                  <input
                    required
                    value={edit.title}
                    onChange={(e) =>
                      setEdit({ ...edit, title: e.target.value })
                    }
                  />
                </label>
                <label>
                  Descripción
                  <textarea
                    required
                    rows={4}
                    value={edit.description}
                    onChange={(e) =>
                      setEdit({ ...edit, description: e.target.value })
                    }
                  />
                </label>
                {tab === "projects" ? (
                  <>
                    <label>
                      Categoría
                      <select
                        value={edit.category}
                        onChange={(e) =>
                          setEdit({ ...edit, category: e.target.value })
                        }
                      >
                        {categories.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Estado de intervención
                      <input
                        value={edit.status}
                        onChange={(e) =>
                          setEdit({ ...edit, status: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      Localización confirmada (opcional)
                      <input
                        value={edit.location}
                        onChange={(e) =>
                          setEdit({ ...edit, location: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      Orden destacado
                      <input
                        type="number"
                        min="0"
                        max="999"
                        value={edit.order}
                        onChange={(e) =>
                          setEdit({ ...edit, order: Number(e.target.value) })
                        }
                      />
                    </label>
                    <label className="checkbox">
                      <input
                        type="checkbox"
                        checked={edit.published}
                        onChange={(e) =>
                          setEdit({ ...edit, published: e.target.checked })
                        }
                      />
                      Publicar proyecto
                    </label>
                    <div className="admin-photos">
                      {edit.images.map((i: any, n: number) => (
                        <div key={n}>
                          <img src={i.url} alt={i.alt} />
                          <input
                            aria-label="Descripción de imagen"
                            value={i.alt}
                            onChange={(e) =>
                              setEdit({
                                ...edit,
                                images: edit.images.map((im: any, k: number) =>
                                  k === n ? { ...im, alt: e.target.value } : im,
                                ),
                              })
                            }
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setEdit({
                                ...edit,
                                images: edit.images.filter(
                                  (_: unknown, k: number) => k !== n,
                                ),
                              })
                            }
                          >
                            Quitar
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <label>
                      URL semántica
                      <input
                        required
                        pattern="[a-z0-9-]+"
                        value={edit.slug}
                        onChange={(e) =>
                          setEdit({ ...edit, slug: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      Trabajos incluidos (uno por línea)
                      <textarea
                        value={edit.scope.join("\n")}
                        onChange={(e) =>
                          setEdit({
                            ...edit,
                            scope: e.target.value.split("\n"),
                          })
                        }
                      />
                    </label>
                    <label>
                      Beneficio
                      <textarea
                        value={edit.benefit}
                        onChange={(e) =>
                          setEdit({ ...edit, benefit: e.target.value })
                        }
                      />
                    </label>
                    <img
                      className="editor-image"
                      src={edit.image}
                      alt="Imagen del servicio"
                    />
                    <label className="checkbox">
                      <input
                        type="checkbox"
                        checked={edit.illustrative}
                        onChange={(e) =>
                          setEdit({ ...edit, illustrative: e.target.checked })
                        }
                      />
                      Imagen ilustrativa IA
                    </label>
                    <label className="checkbox">
                      <input
                        type="checkbox"
                        checked={edit.active}
                        onChange={(e) =>
                          setEdit({ ...edit, active: e.target.checked })
                        }
                      />
                      Servicio visible
                    </label>
                  </>
                )}
                <label>
                  Subir fotografías (hasta 5 de 5 MB)
                  <input
                    type="file"
                    multiple={tab === "projects"}
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => upload(e.target.files)}
                  />
                </label>
                <p className="error" role="alert">
                  {error}
                </p>
                <button className="button" disabled={busy}>
                  <Save size={18} /> Guardar cambios
                </button>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
