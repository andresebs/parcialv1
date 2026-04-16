const db = require('../services/mysql.repositorio.service');

const getByTesis = async (req, res) => {
  let connection;
  try {
    const { id_tesis } = req.params;
    connection = await db.getConnection();
    const [rows] = await connection.query(`
      SELECT h.*, et.nombre_estado
      FROM historial_estado_tesis h
      LEFT JOIN estado_tesis et ON h.id_estado_tesis = et.id_estado_tesis
      WHERE h.id_tesis = ?
      ORDER BY h.fecha_cambio DESC
    `, [id_tesis]);
    
    res.json(rows);
  } catch (err) {
    console.error('Error en getByTesis historial:', err);
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) connection.release();
  }
};

const cambiarEstado = async (req, res) => {
  let connection;
  try {
    const { id_tesis, id_estado_tesis } = req.body;
    
    if (!id_tesis || !id_estado_tesis) {
      return res.status(400).json({ error: "Faltan campos requeridos: id_tesis, id_estado_tesis" });
    }

    connection = await db.getConnection();

    const [updateResult] = await connection.query(
      'UPDATE tesis SET id_estado_tesis = ? WHERE id_tesis = ?',
      [id_estado_tesis, id_tesis]
    );

    if (updateResult.affectedRows === 0) {
      return res.status(404).json({ error: 'Tesis no encontrada' });
    }

    const [historialResult] = await connection.query(
      'INSERT INTO historial_estado_tesis (id_tesis, id_estado_tesis) VALUES (?, ?)',
      [id_tesis, id_estado_tesis]
    );

    res.status(201).json({ 
      message: 'Estado de la tesis actualizado exitosamente',
      id_historial: historialResult.insertId
    });
  } catch (err) {
    console.error('Error en cambiarEstado:', err);
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) connection.release();
  }
};

module.exports = { getByTesis, cambiarEstado };
