# LudoHub — Workers Python (Batch, Qualité des données & Tâches planifiées)

Ce dossier regroupe les scripts Python autonomes chargés de :
1. **Validation lexicale des grilles croisées H/V** (*Mots codés* & *Mots casés*) — garantie **zéro mot fantôme** (`validate_crosswords.py`).
2. **Audit d'intégrité des banques ludiques** (`audit_banks.py`) :
   - ≥ 500 questions uniques dans `QuizQuestion`,
   - 100 pays complets (`Country`) avec spécification de drapeau SVG,
   - solvabilité exacte (entiers strictement positifs) des 105 niveaux *Le compte est bon* et 90 niveaux *Puzzle mathématique*.
3. **Génération quotidienne du Défi du jour** (`daily_challenge_cron.py`) avec fenêtre glissante de 14 jours sans répétition.
4. **Maintenance & agrégation** (`maintenance_cron.py`) : statistiques globales et purge des codes OTP et refresh tokens expirés.

## Installation de l'environnement virtuel (`venv`)

```bash
cd workers
python -m venv .venv

# Windows (PowerShell)
.\.venv\Scripts\Activate.ps1

# Linux / macOS
source .venv/bin/activate

pip install -r requirements.txt
```

## Variables d'environnement partagées avec `api/`

Les scripts lisent automatiquement `../api/.env` et `../api/.env.local` (ou les variables d'environnement système) :

- `DATABASE_URL` : chaîne de connexion SQL (SQLite par défaut en dev : `sqlite:///../api/var/data_dev.db`)
- `APP_ENV` : `dev` | `prod`
- `DAILY_CHALLENGE_SALT` : sel optionnel pour le générateur déterministe du défi quotidien

## Exécution manuelle

```bash
python validate_crosswords.py
python audit_banks.py
python daily_challenge_cron.py --days 7
python maintenance_cron.py
```

## Exemples de `crontab` (production)

```cron
# Génération du Défi du jour chaque nuit à 00:05
5 0 * * * /srv/ludohub/workers/.venv/bin/python /srv/ludohub/workers/daily_challenge_cron.py >> /var/log/ludohub-daily.log 2>&1

# Purge des OTP / refresh tokens expirés et agrégation des stats toutes les heures
0 * * * * /srv/ludohub/workers/.venv/bin/python /srv/ludohub/workers/maintenance_cron.py >> /var/log/ludohub-maintenance.log 2>&1

# Audit hebdomadaire d'intégrité des banques (dimanche à 03:00)
0 3 * * 0 /srv/ludohub/workers/.venv/bin/python /srv/ludohub/workers/audit_banks.py >> /var/log/ludohub-audit.log 2>&1
```
