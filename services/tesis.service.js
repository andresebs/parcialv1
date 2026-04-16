const dbRepositorio = require('../services/mysql.repositorio.service');
const dbAcademico = require('../services/mysql.academico.service');


const validarTesisActivas = async (id_profesor) => {
  try {
    const [rows] = await dbRepositorio.query(`
      SELECT COUNT(*) as count FROM tesis 
      WHERE (id_tutor_principal = ? OR id_cotutor = ?) 
      AND id_estado_tesis IN (SELECT id_estado_tesis FROM estado_tesis WHERE nombre_estado = 'Activa' OR id_estado_tesis = 1)
    `, [id_profesor, id_profesor]);
    
    return rows[0].count < 3;
  } catch (err) {
    throw new Error(err.message);
  }
};


const getAllEstados = async () => {
  try {
    const [rows] = await dbRepositorio.query('SELECT * FROM estado_tesis');
    return rows;
  } catch (err) {
    throw new Error(err.message);
  }
};


const getTesisByProfesor = async (id_profesor) => {
  try {
    const [rows] = await dbRepositorio.query(`
      SELECT t.*, et.nombre_estado
      FROM tesis t
      LEFT JOIN estado_tesis et ON t.id_estado_tesis = et.id_estado_tesis
      WHERE t.id_tutor_principal = ? OR t.id_cotutor = ?
      ORDER BY t.fecha_inicio DESC
    `, [id_profesor, id_profesor]);
    
    return rows;
  } catch (err) {
    throw new Error(err.message);
  }
};

module.exports = { validarTesisActivas, getAllEstados, getTesisByProfesor };
