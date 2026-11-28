const { Router } = require('express') // manejador de ruta
const controller= require('../controllers/producto.controller') // Controlador (logico)

const router = Router() // Considerar los verbo

router.get( '/' ,controller.listarProductos)
router.get( '/:id' ,controller.obtenerProducto)
router.post('/',controller.crearProducto)

router.put('/:id', controller.actualizarProducto)
router.delete('/:id', controller.eliminarProducto)

module.exports = router

