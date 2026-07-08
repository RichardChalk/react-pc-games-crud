import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:3000/games";

function App() {
  const [games, setGames] = useState([]);
  const [gameId, setGameId] = useState("");
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [price, setPrice] = useState("");
  const [inStock, setInStock] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusType, setStatusType] = useState("info");

  // Starta appen genom att hämta alla spel
  useEffect(() => {
    loadGames();
  }, []);

  // READ: hämta alla spel från JSON Server
  async function loadGames() {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Kunde inte hämta spel från servern.");
      }

      const gamesFromServer = await response.json();
      setGames(gamesFromServer);
      setStatus(`Antal spel: ${gamesFromServer.length}`, "info");
    } catch (error) {
      setStatus(error.message, "error");
    }
  }

  // Körs när formuläret skickas
  // Om gameId är tomt skapar vi ett nytt spel.
  // Om gameId har ett värde uppdaterar vi ett befintligt spel.
  async function handleSubmit(event) {
    event.preventDefault();

    const game = {
      title: title,
      genre: genre,
      price: Number(price),
      inStock: inStock,
    };

    if (game.title === "" || game.genre === "") {
      setStatus("Titel och genre måste fyllas i.", "error");
      return;
    }

    if (Number.isNaN(game.price)) {
      setStatus("Pris måste vara ett nummer.", "error");
      return;
    }

    if (gameId === "") {
      await createGame(game);
    } else {
      await updateGame(gameId, game);
    }

    resetForm();
    await loadGames();
  }

  // CREATE: skapa ett nytt spel
  async function createGame(game) {
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(game),
      });

      if (!response.ok) {
        throw new Error("Kunde inte skapa spelet.");
      }

      setStatus("Spelet har skapats.", "success");
    } catch (error) {
      setStatus(error.message, "error");
    }
  }

  // Förbered formuläret för UPDATE
  async function startEdit(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`);

      if (!response.ok) {
        throw new Error("Kunde inte hämta spelet.");
      }

      const game = await response.json();

      setGameId(game.id);
      setTitle(game.title);
      setGenre(game.genre);
      setPrice(game.price);
      setInStock(game.inStock);
      setStatus("Du redigerar nu ett spel.", "info");

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setStatus(error.message, "error");
    }
  }

  // UPDATE: uppdatera ett befintligt spel
  async function updateGame(id, game) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(game),
      });

      if (!response.ok) {
        throw new Error("Kunde inte uppdatera spelet.");
      }

      setStatus("Spelet har uppdaterats.", "success");
    } catch (error) {
      setStatus(error.message, "error");
    }
  }

  // DELETE: ta bort ett spel
  async function deleteGame(id) {
    const userConfirmed = confirm("Vill du verkligen ta bort detta spel?");

    if (!userConfirmed) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Kunde inte ta bort spelet.");
      }

      setStatus("Spelet har tagits bort.", "success");
      await loadGames();
    } catch (error) {
      setStatus(error.message, "error");
    }
  }

  function resetForm() {
    setGameId("");
    setTitle("");
    setGenre("");
    setPrice("");
    setInStock(false);
  }

  function setStatus(message, type) {
    setStatusMessage(message);
    setStatusType(type);
  }

  return (
    <main className="page">
      <h1>PC Games CRUD</h1>

      <section className="form-card">
        <h2>Lägg till eller uppdatera spel</h2>

        <form id="gameForm" onSubmit={handleSubmit}>
          <input id="gameId" type="hidden" value={gameId} readOnly />

          <label htmlFor="titleInput">Titel</label>
          <input
            id="titleInput"
            type="text"
            placeholder="Exempel: Minecraft"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />

          <label htmlFor="genreInput">Genre</label>
          <input
            id="genreInput"
            type="text"
            placeholder="Exempel: RPG"
            value={genre}
            onChange={(event) => setGenre(event.target.value)}
          />

          <label htmlFor="priceInput">Pris</label>
          <input
            id="priceInput"
            type="number"
            placeholder="Exempel: 249"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
          />

          <label className="checkbox-row">
            <input
              id="inStockInput"
              type="checkbox"
              checked={inStock}
              onChange={(event) => setInStock(event.target.checked)}
            />
            Finns i lager
          </label>

          <button id="saveButton" type="submit">
            {gameId === "" ? "Spara spel" : "Uppdatera spel"}
          </button>
        </form>

        <p id="statusMessage" className={statusType}>
          {statusMessage}
        </p>
      </section>

      <section>
        <h2>Alla spel</h2>

        <div id="gamesContainer" className="games-grid">
          {games.map((game) => {
            const stockText = game.inStock ? "Finns i lager" : "Slut i lager";
            const stockClass = game.inStock ? "in-stock" : "out-of-stock";

            return (
              <article key={game.id} className="game-card">
                <h3>{game.title}</h3>
                <p>
                  <strong>Genre:</strong> {game.genre}
                </p>
                <p>
                  <strong>Pris:</strong> {game.price} kr
                </p>
                <p className={stockClass}>{stockText}</p>

                <div className="card-buttons">
                  <button
                    className="edit-button"
                    onClick={() => startEdit(game.id)}
                  >
                    Redigera
                  </button>
                  <button
                    className="delete-button"
                    onClick={() => deleteGame(game.id)}
                  >
                    Ta bort
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}

export default App;
