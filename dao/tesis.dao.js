const db = require('../services/mysql.repositorio.service');

const getAll = async (req, res) => {
  let connection;
  try {
    connection = await db.getConnection();
    const [rows] = await connection.query(`
      SELECT t.*, 
             et.nombre_estado,
             GROUP_CONCAT(a.nombre_completo SEPARATOR ', ') as autores
      FROM tesis t
      LEFT JOIN estado_tesis et ON t.id_estado_tesis = et.id_estado_tesis
      LEFT JOIN autor a ON t.id_tesis = a.id_tesis
      GROUP BY t.id_tesis
    `);
    res.json(rows);
  } catch (err) {
    console.error('Error en getAll tesis:', err);
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) connection.release();
  }
};

const getById = async (req, res) => {
  let connection;
  try {
    connection = await db.getConnection();
    const [rows] = await connection.query(`
      SELECT t.*, 
             et.nombre_estado,
             GROUP_CONCAT(a.nombre_completo SEPARATOR ', ') as autores
      FROM tesis t
      LEFT JOIN estado_tesis et ON t.id_estado_tesis = et.id_estado_tesis
      LEFT JOIN autor a ON t.id_tesis = a.id_tesis
      WHERE t.id_tesis = ?
      GROUP BY t.id_tesis
    `, [req.params.id]);
    
    if (!rows[0]) return res.status(404).json({ error: 'Tesis no encontrada' });
    res.json(rows[0]);
  } catch (err) {
    console.error('Error en getById tesis:', err);
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) connection.release();
  }
};

const create = async (req, res) => {
  let connection;
  try {
    const { titulo, archivo_adjunto_url, id_estado_tesis, id_tutor_principal, id_cotutor, autores } = req.body;
    
    if (!titulo || !id_tutor_principal) {
      return res.status(400).json({ error: "Faltan campos requeridos: titulo, id_tutor_principal" });
    }

    connection = await db.getConnection();

    const [tesisTutor] = await connection.query(`
      SELECT COUNT(*) as count FROM tesis 
      WHERE id_tutor_principal = ? AND id_estado_tesis IN (1)
    `, [id_tutor_principal]);

    if (tesisTutor[0].count >= 3) {
      return res.status(400).json({ error: "El tutor principal ya tiene 3 tesis activas. No puede tener más." });
    }

    if (id_cotutor) {
      const [tesisCotutor] = await connection.query(`
        SELECT COUNT(*) as count FROM tesis 
        WHERE id_cotutor = ? AND id_estado_tesis IN (1)
      `, [id_cotutor]);

      if (tesisCotutor[0].count >= 3) {
        return res.status(400).json({ error: "El cotutor ya tiene 3 tesis activas. No puede tener más." });
      }
    }

    const [result] = await connection.query(
      `INSERT INTO tesis (titulo, archivo_adjunto_url, id_estado_tesis, id_tutor_principal, id_cotutor) 
       VALUES (?, ?, ?, ?, ?)`,
      [titulo, archivo_adjunto_url || null, id_estado_tesis || 1, id_tutor_principal, id_cotutor || null]
    );

    const tesis_id = result.insertId;

    if (autores && Array.isArray(autores) && autores.length > 0) {
      for (const nombre_autor of autores) {
        await connection.query(
          'INSERT INTO autor (nombre_completo, id_tesis) VALUES (?, ?)',
          [nombre_autor, tesis_id]
        );
      }
    }

    await connection.query(
      'INSERT INTO historial_estado_tesis (id_tesis, id_estado_tesis) VALUES (?, ?)',
      [tesis_id, id_estado_tesis || 1]
    );

    res.status(201).json({ 
      id_tesis: tesis_id,
      titulo, 
      archivo_adjunto_url: archivo_adjunto_url || null, 
      id_estado_tesis: id_estado_tesis || 1,
      id_tutor_principal,
      id_cotutor: id_cotutor || null,
      autores: autores || [],
      message: 'Tesis registrada exitosamente' 
    });
  } catch (err) {
    console.error('Error en create tesis:', err);
    res.status(500).json({ error: err.message });
  } finally {
    if (connection) connection.release();
  }
};

module.exports = { getAll, getById, create };
