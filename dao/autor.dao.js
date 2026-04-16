const db = require('../services/mysql.repositorio.service');

const getAll = async (req, res) => {
  let connection;
  try {
    connection = await db.getConnection();
    const [rows] = await connection.query('SELECT * FROM autor');
    res.json(rows);
  } catch (err) {
    console.error('Error en getAll autores:', err);
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) connection.release();
  }
};

const getByTesis = async (req, res) => {
  let connection;
  try {
    const { id_tesis } = req.params;
    connection = await db.getConnection();
    const [rows] = await connection.query(
      'SELECT * FROM autor WHERE id_tesis = ?',
      [id_tesis]
    );
    res.json(rows);
  } catch (err) {
    console.error('Error en getByTesis:', err);
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) connection.release();
  }
};

const create = async (req, res) => {
  let connection;
  try {
    const { nombre_completo, id_tesis } = req.body;
    
    if (!nombre_completo || !id_tesis) {
      return res.status(400).json({ error: "Faltan campos requeridos: nombre_completo, id_tesis" });
    }

    connection = await db.getConnection();
    const [result] = await connection.query(
      'INSERT INTO autor (nombre_completo, id_tesis) VALUES (?, ?)',
      [nombre_completo, id_tesis]
    );
    
    res.status(201).json({ 
      id_autor: result.insertId,
      nombre_completo, 
      id_tesis,
      message: 'Autor registrado exitosamente' 
    });
  } catch (err) {
    console.error('Error en create autor:', err);
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) connection.release();
  }
};

module.exports = { getAll, getByTesis, create };
