const db = require('../services/mysql.academico.service');

const getAll = async (req, res) => {
  let connection;
  try {
    connection = await db.getConnection();
    const [rows] = await connection.query('SELECT * FROM titulo_academico');
    res.json(rows);
  } catch (err) {
    console.error('Error en getAll titulos:', err);
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) connection.release();
  }
};

const getByProfesor = async (req, res) => {
  let connection;
  try {
    const { id_profesor } = req.params;
    connection = await db.getConnection();
    const [rows] = await connection.query(
      'SELECT * FROM titulo_academico WHERE id_profesor = ?',
      [id_profesor]
    );
    res.json(rows);
  } catch (err) {
    console.error('Error en getByProfesor:', err);
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) connection.release();
  }
};

const create = async (req, res) => {
  let connection;
  try {
    const { nombre_titulo, institucion, anio_obtencion, id_profesor } = req.body;
    
    if (!nombre_titulo || !id_profesor) {
      return res.status(400).json({ error: "Faltan campos requeridos: nombre_titulo, id_profesor" });
    }

    connection = await db.getConnection();
    const [result] = await connection.query(
      'INSERT INTO titulo_academico (nombre_titulo, institucion, anio_obtencion, id_profesor) VALUES (?, ?, ?, ?)',
      [nombre_titulo, institucion || null, anio_obtencion || null, id_profesor]
    );
    
    res.status(201).json({ 
      id_titulo: result.insertId,
      nombre_titulo, 
      institucion: institucion || null, 
      anio_obtencion: anio_obtencion || null,
      id_profesor,
      message: 'Título académico registrado exitosamente' 
    });
  } catch (err) {
    console.error('Error en create titulo:', err);
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) connection.release();
  }
};

module.exports = { getAll, getByProfesor, create };
