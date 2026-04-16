const express = require("express");
const router = express.Router();
const profesorDao = require("../dao/profesor.dao");
const tituloAcademicoDao = require("../dao/titulo_academico.dao");

router.get('/profesores', profesorDao.getAll);
router.get('/profesores/:id', profesorDao.getById);
router.post('/profesores', profesorDao.create);
router.put('/profesores/:id', profesorDao.update);

router.get('/titulos-academicos', tituloAcademicoDao.getAll);
router.get('/profesores/:id_profesor/titulos', tituloAcademicoDao.getByProfesor);
router.post('/titulos-academicos', tituloAcademicoDao.create);

module.exports = router;
