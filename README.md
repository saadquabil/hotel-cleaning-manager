# Hotel Manager v3 — Guide de démarrage

## Prérequis
- Java 21
- PostgreSQL 14+
- Node.js 18+
- IntelliJ IDEA

---

## ⚡ Démarrage en 3 étapes

### Étape 1 — Base de données (pgAdmin)

Créez une base de données nommée `hotel_manager` :
```sql
CREATE DATABASE hotel_manager;
```

### Étape 2 — Backend (IntelliJ)

1. Ouvrez IntelliJ → **File > Open** → sélectionnez le dossier `backend/`
2. Modifiez `src/main/resources/application.properties` :
   ```properties
   spring.datasource.password=VOTRE_MOT_DE_PASSE_POSTGRES
   ```
3. Clic droit sur `HotelManagerApplication.java` → **Run**
4. ✅ Le backend démarre sur http://localhost:8080

**Les données de démo sont créées automatiquement au premier démarrage.**

### Étape 3 — Frontend (Terminal)

```bash
cd frontend
npm install
npm run dev
```

Ouvrez http://localhost:5173

---

## Comptes de démonstration

| Rôle | Email | Mot de passe |
|------|-------|-------------|
| Admin | admin@hotel.com | admin123 |
| Superviseur | sophie@hotel.com | sophie123 |
| Agent | karim@hotel.com | karim123 |
| Agent | fatima@hotel.com | fatima123 |

---

## API Endpoints

### Auth (Public)
- `POST /api/auth/login` — Connexion
- `POST /api/auth/register` — Inscription

### Admin (ADMIN)
- `GET/POST /api/admin/chambres`
- `PUT/DELETE /api/admin/chambres/{id}`
- `GET/POST /api/admin/utilisateurs`
- `PUT/DELETE /api/admin/utilisateurs/{id}`

### Superviseur (SUPERVISEUR)
- `GET/POST /api/supervisor/taches`
- `GET/POST /api/supervisor/affectations`
- `GET /api/supervisor/chambres`
- `GET /api/supervisor/agents`

### Agent (AGENT)
- `GET /api/agent/planning`
- `PATCH /api/agent/taches/{id}/statut`

---

## Stack Technique
- **Backend** : Spring Boot 3.2 + Spring Security + JWT + JPA + PostgreSQL
- **Frontend** : React 18 + Vite + Axios
- **Design** : Cormorant Garamond + DM Sans, palette or champagne
