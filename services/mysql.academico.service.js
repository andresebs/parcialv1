const mysql = require('mysql2/promise');
const config = require('../env/mysqlConfigAcademico');

const poolAcademico = mysql.createPool(config);

module.exports = poolAcademico;
