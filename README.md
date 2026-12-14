# shinyhunt

A shiny hunting counter and shiny dex tracker for Pokémon Gen 2–9, including Let's Go, Legends: Arceus and Legends: Z-A.

- **Hunts:** pick a target, a game and the methods you're using. The odds update from the game's base rate and the shiny rolls each method adds. The counter shows your odds, your chance of having found it by now, and how many more encounters until you reach a 90% chance.
- **Shiny Dex:** every species, with optional forms and gender variants. Shinies you haven't caught show as silhouettes. You can filter by owned or missing, and by gen.
- **Import:** add shinies you already have by pasting a list, uploading a CSV, or tapping them on a grid.
- **Sync:** connect a fine-grained GitHub token on the Import tab and your hunts and shinies sync across devices. They're saved as `shinyhunt.json` on a separate `data` branch of this repo, so syncing never rebuilds the site.
- **Backup:** Export backup / Restore backup on the Import tab.

## Put it on GitHub Pages

1. Create a new repository on GitHub and upload all the files in this folder (keep the `data` folder).
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, set the source to **Deploy from a branch**, choose `main` and `/ (root)`, then save.
4. After a minute the site will be at `https://<your-username>.github.io/<repo-name>/`.

To try it on your computer first, run `python3 -m http.server` in this folder and open `http://localhost:8000`. Opening `index.html` directly from your files won't load the Pokédex data.

## Sync setup

1. GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.
2. Repository access: Only select repositories → this repo.
3. Repository permissions → Contents: Read and write.
4. On the site's Import tab, enter the repo (`username/shinyhunt`) and paste the token. Do this once on each device.

The token is stored only in that browser. If the repo is public, the `data` branch is public too.

## Data

- Pokédex data comes from PokeAPI's data files, bundled into `data/dex.json`.
- Sprites load from the PokeAPI sprites repository on GitHub.
- Odds rules live in the `GAMES` and `M` lists at the top of `app.js`. Each method adds shiny rolls or sets flat odds.

Pokémon and all related names are trademarks of Nintendo, Game Freak and The Pokémon Company. This is an unofficial fan project.
