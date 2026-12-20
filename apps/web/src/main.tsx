import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  useParams,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowUpRight,
  ArrowRight,
  Phone,
  Menu,
  X,
  MessageCircle,
  Check,
  Plus,
  MapPin,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  quoteSchema,
  type QuoteInput,
  categories,
} from "../../../packages/shared/src/index";
import { api, useData, type Service, type Project } from "./api";
const Admin = React.lazy(() =>
  import("./Admin").then((m) => ({ default: m.Admin })),
);
import "./style.css";
const queryClient = new QueryClient();
function Photo({
  src,
  alt,
  className = "",
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  return (
    <img
      className={className}
      src={src}
      srcSet={
        src.includes("-1280.webp")
          ? `${src.replace("-1280", "-640")} 640w, ${src} 1280w`
          : undefined
      }
      sizes="(max-width: 700px) 100vw, 60vw"
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      width="1280"
      height="900"
    />
  );
}
function Reveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.55 }}
    >
      {children}
    </motion.div>
  );
}
function Button({
  to = "/contacto",
  children = "Cuéntanos tu proyecto",
  light = false,
}: {
  to?: string;
  children?: React.ReactNode;
  light?: boolean;
}) {
  return (
    <Link className={"button " + (light ? "light" : "")} to={to}>
      {children}
      <ArrowUpRight size={18} />
    </Link>
  );
}
function Brand({ header = false }: { header?: boolean }) {
  return (
    <Link
      className={header ? "brand header-brand" : "brand"}
      to="/"
      aria-label="Y3 Construcciones Rifeño, inicio"
    >
      {header ? (
        <>
          <svg width="0" height="0" aria-hidden="true" focusable="false">
            <defs>
              <filter id="y3-header-logo-colors" colorInterpolationFilters="sRGB">
                {/* Blue pixels have more blue than red. Gold pixels have more red. */}
                <feColorMatrix
                  in="SourceGraphic"
                  type="matrix"
                  values="0 0 0 0 1
                          0 0 0 0 1
                          0 0 0 0 1
                          -16 0 16 0 0"
                  result="whiteAreas"
                />
                <feComposite in="whiteAreas" in2="SourceGraphic" operator="atop" />
              </filter>
            </defs>
          </svg>
          <img src="/images/logo-y3.webp" alt="" />
        </>
      ) : (
        <>
          <img src="/logo.svg" width="60" height="44" alt="" />
          <span>
            CONSTRUCCIONES<b>RIFEÑO</b>
          </span>
        </>
      )}
    </Link>
  );
}
function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return (
    <header>
      <div className="nav-wrap">
        <Brand header />
        <nav className={open ? "open" : ""} aria-label="Principal">
          {[
            ["/", "Inicio"],
            ["/servicios", "Servicios"],
            ["/proyectos", "Proyectos"],
            ["/nosotros", "Nosotros"],
            ["/contacto", "Contacto"],
          ].map(([to, label]) => (
            <NavLink key={to} to={to}>
              {label}
            </NavLink>
          ))}
        </nav>
        <Link className="nav-cta" to="/contacto">
          Solicitar presupuesto <ArrowUpRight size={16} />
        </Link>
        <button
          className="menu"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
function Footer() {
  const { data: s } = useData("settings");
  return (
    <>
      <section className="closing">
        <span className="eyebrow">EL SIGUIENTE PASO ES HABLAR</span>
        <h2>
          Tu próximo espacio
          <br />
          empieza con una idea.
        </h2>
        <Button light>Hagámosla realidad</Button>
      </section>
      <footer>
        <div className="footer-top">
          <Brand />
          <p>
            Construcción, reformas y atención al detalle.
            <br />
            Madrid y Comunidad de Madrid.
          </p>
          <a href={"tel:+34" + (s?.phone || "641993307").replace(/\s/g, "")}>
            <Phone size={18} /> {s?.phone || "641 993 307"}
          </a>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Y3 Construcciones Rifeño, S.L.
          </span>
          <div>
            <Link to="/privacidad">Privacidad</Link>
            <Link to="/aviso-legal">Aviso legal</Link>
            <Link to="/cookies">Cookies</Link>
            <Link to="/admin">Acceso privado</Link>
          </div>
        </div>
      </footer>
      <a
        className="whatsapp"
        href={
          "https://wa.me/" +
          (s?.whatsapp || "34641993307") +
          "?text=" +
          encodeURIComponent(
            "Hola, me gustaría consultar un presupuesto para una obra en Madrid.",
          )
        }
        target="_blank"
        rel="noreferrer"
        aria-label="Consultar por WhatsApp"
      >
        <MessageCircle size={22} />
        <span>Hablemos</span>
      </a>
    </>
  );
}
function Intro({
  label,
  title,
  text,
}: {
  label: string;
  title: string;
  text?: string;
}) {
  return (
    <section className="page-intro wrap">
      <span className="eyebrow">{label}</span>
      <h1>{title}</h1>
      {text && <p>{text}</p>}
    </section>
  );
}
function ServiceCards({ limit }: { limit?: number }) {
  const { data, isError } = useData<Service[]>("services");
  if (isError)
    return (
      <p role="alert">
        No se han podido cargar los servicios. Inténtalo de nuevo.
      </p>
    );
  return (
    <div className="service-grid">
      {data?.slice(0, limit).map((s, i) => (
        <Reveal key={s.id}>
          <Link className="service-card" to={"/servicios/" + s.slug}>
            <div className="image-wrap">
              <Photo src={s.image} alt={s.title} />
              <span className="image-label">
                {s.illustrative
                  ? "Inspiración · Imagen IA"
                  : "Fotografía real · Y3"}
              </span>
            </div>
            <div className="card-title">
              <span className="number">0{i + 1}</span>
              <h3>{s.title}</h3>
              <ArrowUpRight size={23} />
            </div>
            <p>{s.description.split(". ")[0].replace(/\.$/, "")}.</p>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}
function ProjectCards({ projects }: { projects: Project[] }) {
  return (
    <div className="project-grid">
      {projects.map((p) => (
        <Reveal key={p.id}>
          <Link to={"/proyectos/" + p.id} className="project-card">
            <div className="image-wrap">
              <Photo src={p.images[0]?.url} alt={p.images[0]?.alt || p.title} />
              <span className="project-link">
                <ArrowUpRight />
              </span>
            </div>
            <span className="eyebrow">
              {p.category} · {p.status}
            </span>
            <h3>{p.title}</h3>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}
function Home() {
  const { data: s } = useData("settings");
  const { data: p } = useData<Project[]>("projects");
  return (
    <>
      <section className="hero">
        <Photo
          src="/images/hero-1280.webp"
          alt="Salón contemporáneo de inspiración, generado con IA"
          eager
        />
        <div className="hero-shade" />
        <div className="hero-content">
          <span className="eyebrow">CONSTRUCCIÓN & REFORMAS · MADRID</span>
          <h1>
            {s?.heroTitle || "Construimos espacios. Transformamos vidas."}
          </h1>
          <p>
            {s?.heroSubtitle ||
              "Construcción y reformas integrales en Madrid. Compromiso, calidad y atención al detalle en cada proyecto."}
          </p>
          <div className="hero-actions">
            <Button light>Solicitar presupuesto</Button>
            <Link className="text-link" to="/servicios">
              Descubrir servicios <ArrowRight size={18} />
            </Link>
          </div>
        </div>
        <div className="hero-bottom">
          <span>ESPACIOS PENSADOS PARA VIVIRLOS</span>
          <span>Imagen de inspiración generada con IA</span>
          <a href="#presentacion" aria-label="Descubrir Y3">
            ↓
          </a>
        </div>
      </section>
      <section id="presentacion" className="wrap intro-split">
        <Reveal>
          <span className="eyebrow">01 / CONOCE Y3</span>
          <h2>
            Una buena obra
            <br />
            empieza por
            <br />
            <em>escucharte.</em>
          </h2>
        </Reveal>
        <Reveal>
          <p className="lead">
            Tu casa es más que un espacio. Es la forma en que quieres vivir.
          </p>
          <p>
            En Y3 Construcciones Rifeño realizamos trabajos de construcción,
            reforma y mantenimiento en Madrid. Escuchamos lo que necesitas y lo
            trasladamos a soluciones concretas, cuidando tanto la ejecución como
            la comunicación.
          </p>
          <Link className="underlink" to="/nosotros">
            Nuestra manera de trabajar <ArrowUpRight size={18} />
          </Link>
          <div className="values-inline">
            <span>
              <Check /> Atención personal
            </span>
            <span>
              <Check /> Cuidado del detalle
            </span>
          </div>
        </Reveal>
      </section>
      <section className="services-section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">02 / LO QUE HACEMOS</span>
              <h2>De la idea al último detalle.</h2>
            </div>
            <Link className="underlink" to="/servicios">
              Todos los servicios <ArrowUpRight size={18} />
            </Link>
          </div>
          <ServiceCards limit={3} />
        </div>
      </section>
      <section className="wrap work-section">
        <div className="section-head">
          <div>
            <span className="eyebrow">03 / A PIE DE OBRA</span>
            <h2>El trabajo habla por nosotros.</h2>
          </div>
          <p>
            Una mirada real a la ejecución.
            <br />
            Fotografías de trabajos de Y3.
          </p>
        </div>
        <ProjectCards projects={p?.slice(0, 2) || []} />
        <div className="center">
          <Button to="/proyectos">Explorar nuestros trabajos</Button>
        </div>
      </section>
      <section className="craft">
        <Photo
          src="/images/albanileria-1280.webp"
          alt="Operarios de Y3 ejecutando un muro de ladrillo"
        />
        <div>
          <span className="eyebrow">EL VALOR DE HACERLO BIEN</span>
          <h2>
            Personas implicadas.
            <br />
            Trabajo cuidado.
          </h2>
          <p>
            Detrás de cada pared, cada suelo y cada acabado hay decisiones y
            trabajo. Nuestra propuesta es sencilla: entender tu proyecto,
            acordar el alcance y cuidar su ejecución.
          </p>
          {[
            "Soluciones adaptadas a tu espacio",
            "Comunicación durante los trabajos",
            "Atención a materiales y remates",
          ].map((t) => (
            <div className="value" key={t}>
              <Check size={18} />
              {t}
            </div>
          ))}
          <Link className="underlink" to="/nosotros">
            Conoce Y3 <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
      <section className="wrap process">
        <span className="eyebrow">04 / ASÍ EMPEZAMOS</span>
        <h2>Un camino claro, contigo.</h2>
        <div className="steps">
          {[
            ["Hablamos", "Nos cuentas qué necesitas y dónde."],
            ["Estudiamos", "Valoramos el espacio y el alcance."],
            ["Presupuestamos", "Definimos los trabajos y su coste."],
            ["Construimos", "Coordinamos y ejecutamos la obra."],
            ["Revisamos", "Repasamos los detalles y la entrega."],
          ].map(([t, d], i) => (
            <div key={t}>
              <span>0{i + 1}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
function Services() {
  return (
    <>
      <Intro
        label="NUESTROS SERVICIOS"
        title="Todo lo que tu espacio puede llegar a ser."
        text="Desde una intervención puntual hasta una reforma completa. Definimos contigo la solución y el alcance de cada trabajo."
      />
      <section className="wrap page-body">
        <ServiceCards />
      </section>
    </>
  );
}
function ServiceDetail() {
  const { slug } = useParams();
  const { data } = useData<Service[]>("services");
  const s = data?.find((x) => x.slug === slug);
  if (!s)
    return (
      <div className="wrap page-intro">
        {data ? "Servicio no encontrado." : "Cargando servicio…"}
      </div>
    );
  return (
    <>
      <Intro
        label="SERVICIOS / MADRID"
        title={s.title + " en Madrid"}
        text={s.description}
      />
      <section className="wrap detail-grid">
        <figure>
          <Photo src={s.image} alt={s.title} />
          <figcaption>
            {s.illustrative
              ? "Imagen ilustrativa generada con IA. No corresponde a una obra de Y3."
              : "Fotografía real facilitada por Y3."}
          </figcaption>
        </figure>
        <div>
          <span className="eyebrow">EL ALCANCE</span>
          <h2>Soluciones para tu proyecto.</h2>
          {s.scope.map((t) => (
            <div className="value" key={t}>
              <Plus size={18} />
              {t}
            </div>
          ))}
          <p>{s.benefit}</p>
          <Button to={"/contacto?servicio=" + encodeURIComponent(s.title)}>
            Consultar este servicio
          </Button>
        </div>
      </section>
      <section className="wrap page-body">
        {s.slug === "cocinas-banos" && (
          <figure className="bath-inspiration">
            <Photo
              src="/images/bano-1280.webp"
              alt="Baño contemporáneo de inspiración generado con IA"
            />
            <figcaption>
              Inspiración de baño · Imagen generada con IA, no es una obra de
              Y3.
            </figcaption>
          </figure>
        )}
        <h2>También podemos ayudarte con…</h2>
        <div className="related">
          {data
            ?.filter((x) => x.id !== s.id)
            .slice(0, 3)
            .map((x) => (
              <Link to={"/servicios/" + x.slug} key={x.id}>
                {x.title}
                <ArrowUpRight />
              </Link>
            ))}
        </div>
      </section>
    </>
  );
}
function Projects() {
  const { data } = useData<Project[]>("projects");
  const [filter, setFilter] = useState("Todos");
  return (
    <>
      <Intro
        label="TRABAJOS REALES"
        title="Donde las ideas toman forma."
        text="Detalles de ejecución, materiales y personas. Estas fotografías documentan trabajos reales facilitados por Y3, sin localizaciones ni fechas atribuidas."
      />
      <section className="wrap page-body">
        <div className="filters">
          {["Todos", ...categories].map((c) => (
            <button
              className={filter === c ? "selected" : ""}
              key={c}
              onClick={() => setFilter(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <ProjectCards
          projects={
            data?.filter((p) => filter === "Todos" || p.category === filter) ||
            []
          }
        />
        {data &&
          !data.some((p) => filter === "Todos" || p.category === filter) && (
            <p className="empty">
              Todavía no hay fotografías publicadas en esta categoría.
            </p>
          )}
      </section>
    </>
  );
}
function ProjectDetail() {
  const { id } = useParams();
  const { data } = useData<Project[]>("projects");
  const p = data?.find((x) => x.id === id);
  if (!p)
    return (
      <Intro
        label="PROYECTOS"
        title={data ? "Proyecto no encontrado" : "Cargando…"}
      />
    );
  return (
    <>
      <Intro
        label={p.category + " / " + p.status}
        title={p.title}
        text={p.description}
      />
      <section className="wrap page-body">
        <div className="project-gallery">
          {p.images.map((i) => (
            <figure key={i.url}>
              <Photo src={i.url} alt={i.alt} />
              <figcaption>Fotografía real facilitada por Y3.</figcaption>
            </figure>
          ))}
        </div>
        {p.location && (
          <p>
            <MapPin />
            {p.location}
          </p>
        )}
        <Button>Consultar un trabajo similar</Button>
      </section>
    </>
  );
}

function About() {
  return (
    <>
      <Intro
        label="SOMOS Y3"
        title="Cerca de ti. A pie de obra."
        text="Construcción, reformas, albañilería y mantenimiento en Madrid. Nos implicamos en cada trabajo desde la primera conversación."
      />
      <section className="wrap detail-grid">
        <Photo
          src="/images/equipo-1280.webp"
          alt="Un miembro del equipo de Y3 trabajando en cimentación"
        />
        <div>
          <span className="eyebrow">NUESTRA MANERA DE ENTENDER LA OBRA</span>
          <h2>
            Escuchar. Resolver.
            <br />
            Construir.
          </h2>
          <p>
            Una reforma supone decisiones importantes. Queremos que puedas
            hablar de tus necesidades con claridad y entender qué trabajos se
            van a realizar.
          </p>
          <p>
            Abordamos cada intervención con atención a su contexto: el estado
            del espacio, los materiales, el uso que tendrá y las prioridades del
            cliente. El alcance se acuerda en el presupuesto de cada proyecto.
          </p>
          <Button>Hablemos de tu idea</Button>
        </div>
      </section>
      <section className="wrap page-body">
        <Photo
          className="wide-photo"
          src="/images/fachada-1280.webp"
          alt="Operario de Y3 en un cerramiento exterior"
        />
      </section>
    </>
  );
}
function Contact() {
  const { data: s } = useData("settings");
  const { data: services } = useData<Service[]>("services");
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const form = useForm<QuoteInput>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      service: new URLSearchParams(location.search).get("servicio") || "",
      website: "",
    },
  });
  async function send(data: QuoteInput) {
    setError("");
    if (
      files.length > 5 ||
      files.some(
        (f) =>
          f.size > 5 * 1024 * 1024 ||
          !["image/jpeg", "image/png", "image/webp"].includes(f.type),
      )
    ) {
      setError(
        "Selecciona hasta 5 fotos JPG, PNG o WebP de máximo 5 MB cada una.",
      );
      return;
    }
    try {
      const fd = new FormData();
      Object.entries(data).forEach(([k, v]) => fd.append(k, String(v)));
      files.forEach((f) => fd.append("photos", f));
      const result = await api("/quotes", { method: "POST", body: fd });
      setSuccess(result.id);
      form.reset();
      setFiles([]);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <>
      <Intro
        label="HABLEMOS DE TU PROYECTO"
        title="El primer paso es contárnoslo."
        text="Una reforma completa, un espacio que renovar o un trabajo concreto. Queremos conocer tu idea."
      />
      <section className="wrap contact-grid">
        <aside>
          <h2>Contacto directo.</h2>
          <p>Estamos en Madrid y trabajamos en la Comunidad de Madrid.</p>
          <a
            className="contact-phone"
            href={"tel:+34" + (s?.phone || "641993307").replace(/\s/g, "")}
          >
            {s?.phone || "641 993 307"} <ArrowUpRight />
          </a>
          <a
            className="underlink"
            target="_blank"
            rel="noreferrer"
            href={"https://wa.me/" + (s?.whatsapp || "34641993307")}
          >
            Escríbenos por WhatsApp <MessageCircle size={18} />
          </a>
          <div className="note">
            Versión local de presentación. Utiliza datos ficticios para probar
            el formulario. Las solicitudes se guardan en la base de datos local;
            no se envían correos.
          </div>
        </aside>
        <div>
          {success ? (
            <div className="success" role="status">
              <Check size={40} />
              <h2>Tu solicitud está guardada.</h2>
              <p>Referencia: {success}</p>
              <p>
                En esta presentación puedes consultarla en el panel privado.
              </p>
              <button className="button" onClick={() => setSuccess("")}>
                Nueva solicitud <Plus size={18} />
              </button>
            </div>
          ) : (
            <form onSubmit={form.handleSubmit(send)} noValidate>
              <h2>Solicitar presupuesto</h2>
              <div className="form-grid">
                {[
                  ["name", "Nombre", "text"],
                  ["phone", "Teléfono", "tel"],
                  ["email", "Correo electrónico", "email"],
                  ["municipality", "Municipio", "text"],
                ].map(([key, label, type]) => (
                  <label key={key}>
                    {label} *
                    <input
                      type={type}
                      autoComplete={
                        key === "name"
                          ? "name"
                          : key === "phone"
                            ? "tel"
                            : key === "email"
                              ? "email"
                              : "address-level2"
                      }
                      {...form.register(key as keyof QuoteInput)}
                      aria-invalid={
                        !!form.formState.errors[key as keyof QuoteInput]
                      }
                    />
                    <span className="error">
                      {form.formState.errors[key as keyof QuoteInput]?.message}
                    </span>
                  </label>
                ))}
              </div>
              <label>
                Tipo de servicio *
                <select {...form.register("service")}>
                  <option value="">Selecciona un servicio</option>
                  {services?.map((x) => (
                    <option key={x.id}>{x.title}</option>
                  ))}
                  <option>Otro trabajo</option>
                </select>
                <span className="error">
                  {form.formState.errors.service?.message}
                </span>
              </label>
              <label>
                Cuéntanos qué necesitas *
                <textarea
                  rows={5}
                  placeholder="Qué quieres reformar, medidas aproximadas, estado actual…"
                  {...form.register("description")}
                />
                <span className="error">
                  {form.formState.errors.description?.message}
                </span>
              </label>
              <label className="file-input">
                Fotografías opcionales
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={(e) => setFiles(Array.from(e.target.files || []))}
                />
                <small>
                  Hasta 5 imágenes · JPG, PNG o WebP · 5 MB por archivo
                </small>
              </label>
              <div className="honeypot" aria-hidden="true">
                <label>
                  Web
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    {...form.register("website")}
                  />
                </label>
              </div>
              <label className="checkbox">
                <input type="checkbox" {...form.register("privacy")} />
                <span>
                  He leído la{" "}
                  <Link to="/privacidad">política de privacidad</Link> y acepto
                  el tratamiento para gestionar esta solicitud. *
                </span>
              </label>
              <span className="error">
                {form.formState.errors.privacy?.message}
              </span>
              {error && (
                <p role="alert" className="error">
                  {error}
                </p>
              )}
              <button className="button" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting
                  ? "Guardando…"
                  : "Enviar solicitud"}
                <ArrowUpRight size={18} />
              </button>
              <small className="form-note">
                Los campos con * son obligatorios. No adjuntes documentos de
                identidad ni información sensible.
              </small>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
function Legal() {
  const { pathname } = useLocation();
  const { data: s } = useData("settings");
  const cookies = pathname === "/cookies";
  return (
    <>
      <Intro
        label="INFORMACIÓN"
        title={
          cookies
            ? "Cookies"
            : pathname === "/privacidad"
              ? "Política de privacidad"
              : "Aviso legal"
        }
      />
      <section className="wrap legal">
        <p>
          {cookies
            ? "Esta versión no incorpora analítica, publicidad, mapas ni vídeos de terceros. El acceso privado utiliza una cookie de sesión necesaria, HttpOnly, con duración máxima de 8 horas. Los enlaces de WhatsApp abren un servicio externo solo al pulsarlos."
            : pathname === "/privacidad"
              ? s?.privacyText
              : s?.legalText}
        </p>
      </section>
    </>
  );
}
function SEO() {
  const { pathname } = useLocation();
  const { data: services } = useData<Service[]>("services");
  useEffect(() => {
    const service = services?.find((s) => pathname === "/servicios/" + s.slug);
    const title = service
      ? service.title + " en Madrid"
      : (
          {
            "/": "Construcción y reformas en Madrid",
            "/servicios": "Servicios de construcción y reformas",
            "/proyectos": "Trabajos reales de Y3",
            "/nosotros": "Conoce Y3",
            "/contacto": "Solicita tu presupuesto",
          } as Record<string, string>
        )[pathname] || "Y3 Construcciones";
    document.title = title + " | Y3 Construcciones Rifeño";
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        service?.description ||
          "Construcción, reformas y albañilería en Madrid. Habla con Y3 sobre tu proyecto.",
      );
  }, [pathname, services]);
  return null;
}
function App() {
  const { pathname } = useLocation();
  return (
    <MotionConfig reducedMotion="user">
      <SEO />
      {pathname.startsWith("/admin") ? (
        <React.Suspense
          fallback={<p className="wrap page-intro">Cargando administración…</p>}
        >
          <Admin />
        </React.Suspense>
      ) : (
        <>
          <a href="#main" className="skip">
            Saltar al contenido
          </a>
          <Header />
          <main id="main">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/servicios" element={<Services />} />
              <Route path="/servicios/:slug" element={<ServiceDetail />} />
              <Route path="/proyectos" element={<Projects />} />
              <Route path="/proyectos/:id" element={<ProjectDetail />} />
              <Route path="/nosotros" element={<About />} />
              <Route path="/contacto" element={<Contact />} />
              {["privacidad", "aviso-legal", "cookies"].map((p) => (
                <Route path={"/" + p} element={<Legal />} key={p} />
              ))}
              <Route
                path="*"
                element={
                  <Intro label="404" title="Este espacio aún no existe." />
                }
              />
            </Routes>
          </main>
          <Footer />
        </>
      )}
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
