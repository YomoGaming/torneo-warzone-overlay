const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 3000;

const API_KEY = 'AIzaSyCr--t0GeBw9dEDFqwSqxKhJUOscEA0D28'; 
const SHEET_ID = '1Fecg5nfP9zxS3d7te5cwhrUAnySMLrQ4NDs5r90ABnw';

let selectedTeamName = ''; 

app.use(cors());
app.use(express.json());

app.get('/data', async (req, res) => {
    try {
        // Leemos el rango de la tabla (A5:S25 según tu captura)
        const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/'Live Leaderboard'!A5:S25?key=${API_KEY}`;
        const response = await axios.get(url);
        const rows = response.data.values;

        if (!rows || rows.length === 0) return res.status(404).json({error: "No hay datos"});

        // Si no hay equipo seleccionado por el panel, mostramos el 1er lugar por defecto
        const target = selectedTeamName || rows[0][1]; 

        // Buscamos la fila del equipo
        const teamRow = rows.find(row => row[1] === target);

        if (teamRow) {
            res.json({
                place: teamRow[0],           // Columna A (1st, 2nd...)
                team: teamRow[1],            // Columna B (Nombre)
                points: teamRow[17],         // Columna R (Total)
                isMatchPoint: teamRow[18] === "Match Point" // Columna S
            });
        } else {
            res.json({ error: "Equipo no encontrado" });
        }
    } catch (e) {
        res.status(500).json({error: "Error leyendo Sheets"});
    }
});

app.post('/set-team', (req, res) => {
    selectedTeamName = req.body.team;
    res.json({ success: true, watching: selectedTeamName });
});

app.listen(port, () => console.log("Servidor Cloud Activo"));
