import { EQUIPO, ID_VIDEO_NOSOTROS } from "../utils/contenido.js";

// Página "Nosotros": de qué se trata la empresa, un video embebido y el equipo de desarrollo.
export default function PaginaNosotros() {
  return (
    <div className="container py-5">
      <header className="mb-4 aparecer">
        <h1 className="h2 fw-bold">Nosotros</h1>
        <p className="lead">
          Fuma es una marca chilena de ropa urbana. Hacemos básicos de algodón, polerones y accesorios con diseños
          propios y estampados en serigrafía.
        </p>
      </header>

      <div className="row g-4 align-items-center mb-5">
        <section className="col-lg-6" aria-labelledby="titulo-mision">
          <h2 id="titulo-mision" className="h4 fw-bold">Nuestra misión</h2>
          <p>
            Ofrecer ropa cómoda, de buena calidad y a precios justos, cuidando cada etapa: desde el diseño hasta que la
            prenda llega a tu casa.
          </p>
          <h2 className="h4 fw-bold">Cómo estampamos</h2>
          <p className="mb-0">
            En el video puedes ver el proceso de serigrafía, la técnica que usamos para nuestras poleras estampadas.
          </p>
        </section>
        <section className="col-lg-6" aria-label="Video sobre el proceso de serigrafía">
          <div className="ratio ratio-16x9 rounded overflow-hidden shadow-sm">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${ID_VIDEO_NOSOTROS}`}
              title="Video: cómo se estampa una polera con serigrafía"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          </div>
        </section>
      </div>

      <section aria-labelledby="titulo-equipo">
        <h2 id="titulo-equipo" className="h4 fw-bold mb-3">Equipo de desarrollo</h2>
        <div className="row g-3">
          {EQUIPO.map((integrante) => (
            <article className="col-md-4" key={integrante.github}>
              <div className="card h-100 shadow-sm tarjeta-resumen">
                <div className="card-body">
                  <h3 className="h5">{integrante.nombre}</h3>
                  <p className="text-muted mb-2">{integrante.rol}</p>
                  <a href={`https://github.com/${integrante.github}`} target="_blank" rel="noreferrer">
                    @{integrante.github}
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
