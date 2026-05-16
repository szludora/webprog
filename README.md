# Egyszerű Reszponzív Blog Platform

Ez a projekt egy Node.js (Express) alapú, minimalista, reszponzív blogplatform.

## Választott Kiegészítő Funkciók (Mérföldkövek)

1. **ORM Rendszer Használata**: Sequelize ORM használata SQLite adatbázissal.
2. **Autentikáció**: Felhasználói regisztráció és bejelentkezés JSON Web Token (JWT) segítségével.

## Az Alkalmazás Felépítése

- **Backend**: Express.js REST API végpontok, adatvalidáció és JWT middleware védelem.
- **Adatbázis**: Relációs SQLite (fájl alapú, nem igényel külső szervert).
- **Frontend**: Vanilla JS, reszponzív CSS Flexbox/Grid (mobil 360px és desktop 1366px optimalizált).

## Telepítési és Konfigurációs Útmutató

### Előfeltételek

- Node.js (v16 vagy újabb)

### Telepítési Lépések

1. Telepítsd a csomagokat:

   ```bash
   npm install
   ```

2. Inicializáld az adatbázist és töltsd fel tesztadatokkal:

```bash
npm run init-db
```

3. Indítsd el a szervert:

   ```bash
   npm start

   ```

4. Nyisd meg a böngészőben:

```
http://localhost:3000
```

5. Tesztek futtatása

```
npm test
```

Metódus Végpont Védettség Leírás
POST /api/auth/register Publikus Új felhasználó regisztrációja
POST /api/auth/login Publikus Bejelentkezés, JWT tokent ad vissza
GET /api/posts Publikus Minden blogbejegyzés listázása
GET /api/posts/:id Publikus Egy adott bejegyzés és kommentjeinek lekérése
POST /api/posts Védett (JWT) Új blogbejegyzés létrehozása
POST /api/posts/:id/comments Publikus Komment hozzáadása egy bejegyzéshez
