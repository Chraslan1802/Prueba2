const express = require('express');
const cors = require('cors');
const wol = require('wol');
const path = require('path');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Ruta para enviar Wake-on-LAN con GET usando query params
app.get('/api/wake', (req, res) => {
    const { macAddress, ip, port } = req.query;

    if (!macAddress) {
        return res.status(400).json({ error: 'MAC Address es requerido' });
    }

    console.log(`Enviando WoL a: ${macAddress}`);

    wol.wake(macAddress, {
        address: ip || '255.255.255.255',
        port: port ? parseInt(port) : 9
    }, (error) => {
        if (error) {
            console.error('Error:', error);
            return res.status(500).json({ error: 'Error enviando WoL: ' + error.message });
        }
        console.log('Paquete enviado exitosamente');
        res.status(200).json({
            success: true,
            message: `Magic packet enviado a ${macAddress}`
        });
    });
});

// Ruta para servir el archivo HTML
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Ruta GET para comprobar que el servidor está activo
app.get('/api/status', (req, res) => {
    res.json({
        message: 'Servidor Wake-on-LAN funcionando',
        endpoints: {
            wake: 'GET /api/wake',
            example: '/api/wake?macAddress=18:66:DA:31:C9:97&ip=255.255.255.255&port=9'
        }
    });
});

// Manejo de errores 404
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

// Iniciar servidor
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`✅ Servidor WoL ejecutándose en http://localhost:${PORT}`);
    console.log(`📱 Interfaz web disponible en http://localhost:${PORT}`);
});