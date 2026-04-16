const express = require("express");
const router = express.Router();
const tesisDao = require("../dao/tesis.dao");
const autorDao = require("../dao/autor.dao");
const historialDao = require("../dao/historial_estado_tesis.dao");

router.get('/tesis', tesisDao.getAll);
router.get('/tesis/:id', tesisDao.getById);
router.post('/tesis', tesisDao.create);

router.get('/autores', autorDao.getAll);
router.get('/tesis/:id_tesis/autores', autorDao.getByTesis);
router.post('/autores', autorDao.create);

router.get('/tesis/:id_tesis/historial', historialDao.getByTesis);
router.post('/historial/cambiar-estado', historialDao.cambiarEstado);

module.exports = router;
