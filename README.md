# Digitales Kursprogramm

 Web-App zur Darstellung des Grobprogramms eines Ausbildungskurses. Öffentliche Ansicht für Teilnehmende, passwortgeschützte Admin-Ansicht fürs Kursteam. In der Admin-Ansicht können Ort, Mitnehmen-Liste und Links (bspw. zu Online Cudesch) pro Block angepasst werden.

Fork & adapt für deinen Kurs!

## Features

- Grobprogramm-Ansicht für TN
- Block-Details (Ort, Mitnehmen, weiterführende Links)
- Admin-UI zum Editieren der Block-Details direkt im Kurs
- Tagesverantwortliche pro Kurstag

## Struktur

```
.
├── server.js           # Express-Server
├── package.json
├── data/
│   └── schedule.json   # Programmdaten (vom Admin-UI editiert)
└── public/
    ├── index.html      # Öffentliche Ansicht
    └── admin.html      # Admin-Ansicht
```

## Lokal starten

```bash
npm install
ADMIN_PASSWORD=geheim npm start
```

Dann: `http://localhost:3000` (Programm) bzw. `http://localhost:3000/admin` (Admin).

## Konfiguration

| Variable         | Default | Erforderlich | Beschreibung    |
|------------------|---------|--------------|-----------------|
| `PORT`           | `3000`  | nein         | Server-Port     |
| `ADMIN_PASSWORD` | –       | **ja**       | Admin-Passwort  |

Die App startet nicht, wenn `ADMIN_PASSWORD` fehlt.

## Für den eigenen Kurs anpassen

1. Repo forken.
2. `data/schedule.json` mit eigenem Programm befüllen. Struktur: Array von Tagen, jeder mit `date`, `weekday`, `label`, `tagesverantwortliche`, `blocks[]`.
3. Optional: Farben/Branding in `public/`-HTML anpassen.
4. Deployen (siehe unten).

Block-`type`-Codes steuern Farben/Tags in der UI – siehe bestehende Einträge in `schedule.json` als Referenz.

## Deployment: Proxmox LXC + Caddy

### 1. LXC Container
Ubuntu 24.04, 512 MB RAM, 4 GB Disk reichen.

### 2. Node.js installieren
```bash
apt update && apt install -y curl git
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
```

### 3. App deployen
```bash
git clone https://github.com/twombly-rgb/digitales-kursprogramm.git /opt/kursprogramm
cd /opt/kursprogramm
npm install --production
```

### 4. Systemd Service
```bash
cat > /etc/systemd/system/kursprogramm.service << 'EOF'
[Unit]
Description=Digitales Kursprogramm
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/kursprogramm
ExecStart=/usr/bin/node server.js
Environment=PORT=3000
Environment=ADMIN_PASSWORD=dein_passwort_hier
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

systemctl enable --now kursprogramm
```

### 5. Caddy Reverse Proxy
Auf dem Host, Caddyfile ergänzen:
```
kurs.example.ch {
    reverse_proxy <LXC-IP>:3000
}
```
Dann `systemctl reload caddy`.

## Nutzung

- **Teilnehmende**: Root-URL → Programm anschauen, Block antippen für Details
- **Kursteam**: `/admin` → Einloggen, Blöcke editieren (sofort sichtbar)


## Lizenz

MIT – siehe [LICENSE](LICENSE).