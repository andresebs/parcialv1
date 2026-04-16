const mysql = require('mysql2/promise');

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

async function initializeData() {
    console.log('\n=== INICIALIZANDO DATOS BASE ===\n');
    
    try {
        const poolAcademico = mysql.createPool(configAcademico);
        const connAcademico = await poolAcademico.getConnection();
        
        console.log('Insertando estados de profesor en db_academico...');
        await connAcademico.query(`
            INSERT IGNORE INTO estado_profesor (id_estado, descripcion) VALUES 
            (1, 'Activo'),
            (2, 'Inactivo'),
            (3, 'Licencia'),
            (4, 'Jubilado')
        `);
        console.log('✓ Estados de profesor insertados');
        
        connAcademico.release();
        poolAcademico.end();
    } catch (error) {
        console.error('Error en db_academico:', error.message);
    }
    
    try {
        const poolRepositorio = mysql.createPool(configRepositorio);
        const connRepositorio = await poolRepositorio.getConnection();
        
        console.log('\nInsertando estados de tesis en db_repositorio...');
        await connRepositorio.query(`
            INSERT IGNORE INTO estado_tesis (id_estado_tesis, nombre_estado) VALUES 
            (1, 'Activa'),
            (2, 'En Revisión'),
            (3, 'Aprobada'),
            (4, 'Rechazada'),
            (5, 'Completada')
        `);
        console.log('✓ Estados de tesis insertados');
        
        connRepositorio.release();
        poolRepositorio.end();
    } catch (error) {
        console.error('Error en db_repositorio:', error.message);
    }
    
    console.log('\n✓ Inicialización completada\n');
}

initializeData();
