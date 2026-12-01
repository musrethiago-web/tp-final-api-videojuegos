import { useState, useEffect, useMemo } from "react";
import { apiRequest } from "./services/api";

const INITIAL_GAME = {
  title: "",
  genre: "",
  platform: "PC",
  releaseYear: new Date().getFullYear(),
  price: "",
};

const getPlatformClass = (platform) => {
  switch (platform) {
    case "PC":
      return "plat-pc";
    case "PlayStation 5":
      return "plat-ps5";
    case "Xbox Series":
      return "plat-xbox";
    case "Nintendo Switch":
      return "plat-switch";
    default:
      return "plat-multi";
  }
};

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState("Todas");

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({ username: "", email: "", password: "" });

  const [gameForm, setGameForm] = useState(INITIAL_GAME);
  const [editingId, setEditingId] = useState(null);

  const [toast, setToast] = useState(null);

  const notify = (text, type = "info") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setEditingId(null);
    setGameForm(INITIAL_GAME);
  };

  const loadGames = async () => {
    try {
      setLoading(true);
      const data = await apiRequest("/games");
      setGames(data);
    } catch (err) {
      notify("No se pudo conectar con la API", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGames();
  }, []);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const data = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(authForm),
      });

      if (isRegister) {
        notify("Cuenta creada. Ya puedes iniciar sesion.", "success");
        setIsRegister(false);
        setAuthForm({ username: "", email: authForm.email, password: "" });
      } else {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
        setShowAuthModal(false);
        setAuthForm({ username: "", email: "", password: "" });
        notify(`Bienvenido, ${data.user.username}`, "success");
      }
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleGameSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...gameForm,
        releaseYear: Number(gameForm.releaseYear),
        price: Number(gameForm.price),
      };

      if (editingId) {
        const updated = await apiRequest(`/games/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setGames((prev) => prev.map((g) => (g._id === editingId ? updated : g)));
        notify("Registro actualizado", "success");
      } else {
        const created = await apiRequest("/games", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setGames((prev) => [created, ...prev]);
        notify("Titulo agregado al catalogo", "success");
      }

      setEditingId(null);
      setGameForm(INITIAL_GAME);
    } catch (err) {
      if (err.status === 401) {
        handleLogout();
        notify("Tu sesion expiro. Vuelve a ingresar.", "error");
      } else {
        notify(err.message, "error");
      }
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/games/${id}`, { method: "DELETE" });
      setGames((prev) => prev.filter((g) => g._id !== id));
      if (editingId === id) {
        setEditingId(null);
        setGameForm(INITIAL_GAME);
      }
      notify("Titulo eliminado", "info");
    } catch (err) {
      if (err.status === 401) {
        handleLogout();
        notify("Tu sesion expiro. Vuelve a ingresar.", "error");
      } else {
        notify(err.message, "error");
      }
    }
  };

  const startEdit = (game) => {
    setEditingId(game._id);
    setGameForm({
      title: game.title,
      genre: game.genre,
      platform: game.platform,
      releaseYear: game.releaseYear,
      price: game.price,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filteredGames = useMemo(() => {
    return games.filter((g) => {
      const matchesSearch =
        g.title.toLowerCase().includes(search.toLowerCase()) ||
        g.genre.toLowerCase().includes(search.toLowerCase());
      const matchesPlatform =
        platformFilter === "Todas" || g.platform === platformFilter;
      return matchesSearch && matchesPlatform;
    });
  }, [games, search, platformFilter]);

  return (
    <div className="layout">
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          <span className="toast-indicator" />
          {toast.text}
        </div>
      )}

      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-logo">
              <span />
            </div>
            <span className="brand-name">GameIndex</span>
            <span className="brand-tag">VAULT v1.0</span>
          </div>

          <div className="topbar-actions">
            {user ? (
              <>
                <div className="user-pill">
                  <span className="status-dot" />
                  {user.username}
                </div>
                <button className="btn-ghost" onClick={handleLogout}>
                  Cerrar sesion
                </button>
              </>
            ) : (
              <button className="btn-primary" onClick={() => setShowAuthModal(true)}>
                Acceder
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="main-container">
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">Biblioteca Digital &bull; REST API</span>
            <h1>Explora y gestiona tu catalogo de videojuegos</h1>
            <p className="hero-sub">
              Repositorio interactivo conectado en tiempo real a MongoDB con autenticacion segura.
            </p>
          </div>

          <div className="stats-card">
            <span className="stats-number">{games.length}</span>
            <span className="stats-label">Titulos en coleccion</span>
          </div>
        </section>

        <div className={`workspace ${user ? "workspace-split" : ""}`}>
          {user && (
            <aside className="editor-panel">
              <div className="panel-header">
                <div>
                  <span className="panel-kicker">
                    {editingId ? "Modo edicion" : "Panel de control"}
                  </span>
                  <h2>{editingId ? "Editar lanzamiento" : "Nuevo lanzamiento"}</h2>
                </div>
                {editingId && (
                  <button
                    type="button"
                    className="btn-text"
                    onClick={() => {
                      setEditingId(null);
                      setGameForm(INITIAL_GAME);
                    }}
                  >
                    Cancelar
                  </button>
                )}
              </div>

              <form onSubmit={handleGameSubmit} className="stack-form">
                <label>
                  <span>Titulo del juego</span>
                  <input
                    type="text"
                    placeholder="Ej. Counter-Strike 2"
                    value={gameForm.title}
                    onChange={(e) => setGameForm({ ...gameForm, title: e.target.value })}
                    required
                  />
                </label>

                <label>
                  <span>Genero principal</span>
                  <input
                    type="text"
                    placeholder="Ej. Tactical Shooter"
                    value={gameForm.genre}
                    onChange={(e) => setGameForm({ ...gameForm, genre: e.target.value })}
                    required
                  />
                </label>

                <div className="row-2">
                  <label>
                    <span>Plataforma</span>
                    <select
                      value={gameForm.platform}
                      onChange={(e) => setGameForm({ ...gameForm, platform: e.target.value })}
                    >
                      <option value="PC">PC</option>
                      <option value="PlayStation 5">PlayStation 5</option>
                      <option value="Xbox Series">Xbox Series</option>
                      <option value="Nintendo Switch">Nintendo Switch</option>
                      <option value="Multiplataforma">Multiplataforma</option>
                    </select>
                  </label>

                  <label>
                    <span>Lanzamiento</span>
                    <input
                      type="number"
                      min="1970"
                      max="2030"
                      value={gameForm.releaseYear}
                      onChange={(e) => setGameForm({ ...gameForm, releaseYear: e.target.value })}
                      required
                    />
                  </label>
                </div>

                <label>
                  <span>Precio de lista (USD)</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00 para Free-to-Play"
                    value={gameForm.price}
                    onChange={(e) => setGameForm({ ...gameForm, price: e.target.value })}
                    required
                  />
                </label>

                <button type="submit" className="btn-primary full-width">
                  {editingId ? "Guardar cambios" : "Publicar en catalogo"}
                </button>
              </form>
            </aside>
          )}

          <section className="catalog-section">
            <div className="filters-bar">
              <div className="search-wrapper">
                <svg
                  className="search-icon"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="search"
                  className="search-input"
                  placeholder="Filtrar por titulo o genero..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="filter-pills">
                {["Todas", "PC", "PlayStation 5", "Xbox Series", "Nintendo Switch", "Multiplataforma"].map(
                  (plat) => (
                    <button
                      key={plat}
                      className={`pill ${platformFilter === plat ? "pill-active" : ""}`}
                      onClick={() => setPlatformFilter(plat)}
                    >
                      {plat}
                    </button>
                  )
                )}
              </div>
            </div>

            {loading ? (
              <div className="empty-state">Sincronizando catalogo con MongoDB...</div>
            ) : filteredGames.length === 0 ? (
              <div className="empty-state">
                No se encontraron titulos con los filtros seleccionados.
              </div>
            ) : (
              <div className="cards-grid">
                {filteredGames.map((game) => {
                  const isOwner = user && game.createdBy?._id === user.id;
                  const platClass = getPlatformClass(game.platform);

                  return (
                    <article key={game._id} className="game-card">
                      <div className={`card-banner ${platClass}`}>
                        <span className="platform-badge">{game.platform}</span>
                        <span className="mono-year">{game.releaseYear}</span>
                        <span className="banner-watermark">
                          {game.title.slice(0, 2).toUpperCase()}
                        </span>
                      </div>

                      <div className="card-body">
                        <div>
                          <h3 className="card-title">{game.title}</h3>
                          <span className="genre-chip">{game.genre}</span>
                        </div>

                        <div className="card-footer">
                          <div>
                            <span className={`price-tag ${game.price === 0 ? "price-free" : ""}`}>
                              {game.price === 0 ? "FREE TO PLAY" : `$${Number(game.price).toFixed(2)}`}
                            </span>
                            <span className="author-tag">
                              Subido por <strong>{game.createdBy?.username || "Anonimo"}</strong>
                            </span>
                          </div>

                          {isOwner && (
                            <div className="card-actions">
                              <button className="btn-small" onClick={() => startEdit(game)}>
                                Editar
                              </button>
                              <button
                                className="btn-small btn-danger-outline"
                                onClick={() => handleDelete(game._id)}
                              >
                                Borrar
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      {showAuthModal && (
        <div className="modal-backdrop" onClick={() => setShowAuthModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <span className="panel-kicker">Autenticacion JWT</span>
                <h2>{isRegister ? "Crear cuenta" : "Iniciar sesion"}</h2>
              </div>
              <button className="btn-text" onClick={() => setShowAuthModal(false)}>
                Cerrar
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="stack-form">
              {isRegister && (
                <label>
                  <span>Nombre de usuario</span>
                  <input
                    type="text"
                    placeholder="ThiagoMusre"
                    value={authForm.username}
                    onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                    required
                  />
                </label>
              )}

              <label>
                <span>Correo electronico</span>
                <input
                  type="email"
                  placeholder="nombre@dominio.com"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  required
                />
              </label>

              <label>
                <span>Contrasena</span>
                <input
                  type="password"
                  placeholder="Minimo 6 caracteres"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  required
                />
              </label>

              <button type="submit" className="btn-primary full-width">
                {isRegister ? "Registrarme" : "Entrar al panel"}
              </button>
            </form>

            <p className="modal-switch">
              {isRegister ? "Ya tienes una cuenta?" : "Aun no tienes cuenta?"}{" "}
              <button
                type="button"
                className="btn-text underline"
                onClick={() => setIsRegister(!isRegister)}
              >
                {isRegister ? "Inicia sesion" : "Registrate"}
              </button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}