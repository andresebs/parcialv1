const dbAcademico = require('../services/mysql.academico.service');

const getAllEstados = async () => {
  try {
    const [rows] = await dbAcademico.query('SELECT * FROM estado_profesor');
    return rows;
  } catch (err) {
    throw new Error(err.message);
  }
};

const profesorExists = async (id_profesor) => {
  try {
    const [rows] = await dbAcademico.query(
      'SELECT * FROM profesor WHERE id_profesor = ?',
      [id_profesor]
    );
    return rows.length > 0;
  } catch (err) {
    throw new Error(err.message);
  }
};


const getProfesor = async (id_profesor) => {
  try {
    const [rows] = await dbAcademico.query(
      'SELECT * FROM profesor WHERE id_profesor = ?',
      [id_profesor]
    );
    return rows[0] || null;
  } catch (err) {
    throw new Error(err.message);
  }
};

module.exports = { getAllEstados, profesorExists, getProfesor };
