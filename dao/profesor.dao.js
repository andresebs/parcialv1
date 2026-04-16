const db = require('../services/mysql.academico.service');

const getAll = async (req, res) => {
  let connection;
  try {
    connection = await db.getConnection();
    const [rows] = await connection.query('SELECT * FROM profesor');
    res.json(rows);
  } catch (err) {
    console.error('Error en getAll profesores:', err);
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) connection.release();
  }
};

const getById = async (req, res) => {
  let connection;
  try {
    connection = await db.getConnection();
    const [rows] = await connection.query(
      'SELECT * FROM profesor WHERE id_profesor = ?',
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Profesor no encontrado' });
    res.json(rows[0]);
  } catch (err) {
    console.error('Error en getById profesor:', err);
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) connection.release();
  }
};

const create = async (req, res) => {
  let connection;
  try {
    const { id_profesor, nombres, apellidos, correo, id_estado } = req.body;
    
    if (!id_profesor || !nombres || !apellidos || !id_estado) {
      return res.status(400).json({ error: "Faltan campos requeridos: id_profesor, nombres, apellidos, id_estado" });
    }

    connection = await db.getConnection();
    const [result] = await connection.query(
      'INSERT INTO profesor (id_profesor, nombres, apellidos, correo, id_estado) VALUES (?, ?, ?, ?, ?)',
      [id_profesor, nombres, apellidos, correo || null, id_estado]
    );
    
    res.status(201).json({ 
      id_profesor, 
      nombres, 
      apellidos, 
      correo: correo || null, 
      id_estado,
      message: 'Profesor registrado exitosamente' 
    });
  } catch (err) {
    console.error('Error en create profesor:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ error: "El correo o id_profesor ya existe" });
    } else {
      res.status(500).json({ error: err.message });
    }
  } finally {
    if (connection) connection.release();
  }
};

const update = async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const { nombres, apellidos, correo, id_estado } = req.body;
    
    connection = await db.getConnection();
    const [result] = await connection.query(
      'UPDATE profesor SET nombres = ?, apellidos = ?, correo = ?, id_estado = ? WHERE id_profesor = ?',
      [nombres, apellidos, correo || null, id_estado, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Profesor no encontrado' });
    }
    
    res.json({ message: 'Profesor actualizado exitosamente' });
  } catch (err) {
    console.error('Error en update profesor:', err);
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) connection.release();
  }
};

module.exports = { getAll, getById, create, update };
