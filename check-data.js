const mysql = require('mysql2/promise');

const config = {
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'db_academico'
};

async function checkData() {
    const pool = mysql.createPool(config);
    const connection = await pool.getConnection();
    
    try {
        console.log('\n=== VERIFICAR DATOS ===\n');
        
        const [estados] = await connection.query('SELECT * FROM estado_profesor');
        console.log('Estados de Profesor disponibles:');
        console.table(estados);
        
        const [profesores] = await connection.query('SELECT * FROM profesor');
        console.log('\nProfesores existentes:');
        console.table(profesores);
        
    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        connection.release();
        pool.end();
    }
}

checkData();
