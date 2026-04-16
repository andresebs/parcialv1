const mysql = require('mysql2/promise');
const config = require('../env/mysqlConfigRepositorio');

const poolRepositorio = mysql.createPool(config);

module.exports = poolRepositorio;
