const express = require('express');
const sql = require('mssql');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const dbConfig = {
    server: process.env.DB_HOST || 'sqlserver',
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || 'MiClaveSegura2024!',
    database: 'proyectosqlserver',
    options: {
        encrypt: true,
        trustServerCertificate: true,
        enableArithAbort: true,
        connectTimeout: 30000,
        requestTimeout: 30000
    }
};



// CRUD para PROYECTOS
app.get('/api/proyectos', async (req, res) => {
    try {
        const pool = await sql.connect(dbConfig);
        const result = await pool.request().query(`
            SELECT p.*, pe.NOMBRE as DIRECTOR_NOMBRE 
            FROM PROYECTO p
            LEFT JOIN PERSONA pe ON p.CI_DIRIGE = pe.CI_PERSONA
            ORDER BY p.ID_PROYECTO DESC
        `);
        res.json(result.recordset);
        await sql.close();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener proyectos' });
    }
});

app.post('/api/proyectos', async (req, res) => {
    const { 
        ID_PROYECTO, DESCRIPCION, FECHA_INICIO, FECHA_FIN_ESTIMADA, 
        TIPO, MONTO_ESTIMADO, ESTADO, MONTO_INVERTIDO, CI_DIRIGE 
    } = req.body;
    
    try {
        const pool = await sql.connect(dbConfig);
        await pool.request()
            .input('ID_PROYECTO', sql.Numeric, ID_PROYECTO)
            .input('DESCRIPCION', sql.VarChar, DESCRIPCION)
            .input('FECHA_INICIO', sql.Date, FECHA_INICIO)
            .input('FECHA_FIN_ESTIMADA', sql.Date, FECHA_FIN_ESTIMADA)
            .input('TIPO', sql.VarChar, TIPO)
            .input('MONTO_ESTIMADO', sql.Numeric, MONTO_ESTIMADO)
            .input('ESTADO', sql.VarChar, ESTADO)
            .input('MONTO_INVERTIDO', sql.Numeric, MONTO_INVERTIDO)
            .input('CI_DIRIGE', sql.Numeric, CI_DIRIGE)
            .query(`
                INSERT INTO PROYECTO (
                    ID_PROYECTO, DESCRIPCION, FECHA_INICIO, FECHA_FIN_ESTIMADA,
                    TIPO, MONTO_ESTIMADO, ESTADO, MONTO_INVERTIDO, CI_DIRIGE
                ) VALUES (
                    @ID_PROYECTO, @DESCRIPCION, @FECHA_INICIO, @FECHA_FIN_ESTIMADA,
                    @TIPO, @MONTO_ESTIMADO, @ESTADO, @MONTO_INVERTIDO, @CI_DIRIGE
                )
            `);
        
        res.status(201).json({ message: 'Proyecto creado exitosamente' });
        await sql.close();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al crear proyecto: ' + err.message });
    }
});

app.get('/api/personas', async (req, res) => {
    try {
        const pool = await sql.connect(dbConfig);
        const result = await pool.request().query('SELECT CI_PERSONA, NOMBRE, APPAT, APMAT FROM PERSONA');
        res.json(result.recordset);
        await sql.close();
    } catch (err) {
        res.status(500).json({ error: 'Error al obtener personas' });
    }
});

// Inicialización
async function startServer() {
    console.log('⏳ Inicializando base de datos...');
    await new Promise(resolve => setTimeout(resolve, 10000));

    
    app.listen(PORT, () => {
        console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    });
}

startServer();