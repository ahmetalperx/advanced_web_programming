# Final Project — Movies & Series Watchlist

Multi-user watchlist web application built with Python (`Bottle` + `Waitress`), `Tailwind CSS`, and vanilla JavaScript for the **Advanced Web Programming** course at **FERIT Osijek**.

## Structure

```text
project/
├── backend/
│   └── main.py          # Bottle REST API + Waitress server
├── database/
│   └── database.json    # Sample dataset (3 demo users)
├── frontend/
│   ├── index.html       # Home directory template
│   ├── user.html        # Profile & overlay template
│   └── script.js        # Client-side UI & interaction logic
├── requirements.txt
└── README.md
```

## Setup & Run

```bash
cd project
pip install -r requirements.txt
python backend/main.py
```

Optional environment variables for live TMDB/OMDb metadata lookups:

```bash
export TMDB_API_KEY="your_tmdb_read_token_or_api_key"
export OMDB_API_KEY="your_omdb_api_key"
export COOKIE_SECRET="your_session_secret"
```

Open `http://127.0.0.1:7860`.

## Demo Accounts

- `alice` / `alice`
- `bob` / `bob`
- `charlie` / `charlie`
