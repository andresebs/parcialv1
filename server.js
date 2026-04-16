const express = require("express");
const mysql = require('mysql2/promise');
const academicoRoutes = require("./routes/academico.routes");
const repositorioRoutes = require("./routes/repositorio.routes");

const PORT = 5000;
const api = express();

// Configuraciones de BD
const configAcademico = {
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'db_academico'
};

const configRepositorio = {
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'db_repositorio'
};

// Función para inicializar datos base
async function initializeData() {
    try {
        // Inicializar db_academico
        const poolAcademico = mysql.createPool(configAcademico);
        const connAcademico = await poolAcademico.getConnection();
        
        await connAcademico.query(`
            INSERT IGNORE INTO estado_profesor (id_estado, descripcion) VALUES 
            (1, 'Activo'),
            (2, 'Inactivo'),
            (3, 'Licencia'),
            (4, 'Jubilado')
        `);
        
        connAcademico.release();
        poolAcademico.end();
        
        // Inicializar db_repositorio
        const poolRepositorio = mysql.createPool(configRepositorio);
        const connRepositorio = await poolRepositorio.getConnection();
        
        await connRepositorio.query(`
            INSERT IGNORE INTO estado_tesis (id_estado_tesis, nombre_estado) VALUES 
            (1, 'Activa'),
            (2, 'En Revisión'),
            (3, 'Aprobada'),
            (4, 'Rechazada'),
            (5, 'Completada')
        `);
        
        connRepositorio.release();
        poolRepositorio.end();
        
        console.log('✓ Datos base inicializados correctamente');
    } catch (error) {
        console.error('Error al inicializar datos:', error.message);
    }
}

api.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  next();
});

api.use(express.json());
api.use(express.static("public"));

api.use("/api/academico", academicoRoutes);
api.use("/api/repositorio", repositorioRoutes);

api.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

api.use((err, req, res, next) => {
  console.error("Error en servidor:", err);
  res.status(500).json({ error: err.message });
});

// Inicializar datos y luego iniciar el servidor
initializeData().then(() => {
  api.listen(PORT, () => {
    console.log(`Server running in http://localhost:${PORT}`);
  });
});