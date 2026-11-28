//Lógica del módulo TIENDAS
const { pool } = require('../config/database')

const HORA = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/ // HH:MM o HH:MM:SS
const TELEFONO = /^\d{9}$/ // 9 dígitos

// Crear - actualizar
const validarCampos = ({ ciudad, direccion, telefono, responsable, apertura, cierre } = {}) => {
  const errores = []
  const texto = (v) => typeof v === 'string' ? v.trim() : ''

  if (texto(ciudad) === '') errores.push('La ciudad es obligatoria')
  else if (texto(ciudad).length > 100) errores.push('La ciudad no puede superar 100 caracteres')

  if (texto(direccion) === '') errores.push('La dirección es obligatoria')
  else if (texto(direccion).length > 200) errores.push('La dirección no puede superar 200 caracteres')

  if (!TELEFONO.test(texto(telefono))) errores.push('El teléfono debe tener 9 dígitos')

  if (texto(responsable) === '') errores.push('El responsable es obligatorio')
  else if (texto(responsable).length > 100) errores.push('El responsable no puede superar 100 caracteres')

  const aperturaOk = HORA.test(texto(apertura))
  const cierreOk = HORA.test(texto(cierre))
  if (!aperturaOk) errores.push('Verifique la hora de apertura')
  if (!cierreOk) errores.push('Verifique la hora de cierre')
  if (aperturaOk && cierreOk && texto(cierre) <= texto(apertura)) {
    errores.push('La hora de cierre debe ser posterior a la apertura')
  }

  return errores
}

const validarId = (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({
      ok: false,
      message: 'El ID debe ser un número entero mayor a cero'
    })
    return null
  }
  return id
}

const errorServidor = (res, e) => {
  console.error(e)
  res.status(500).json({
    ok: false,
    message: 'Error interno en el servidor'
  })
}

//GET http://localhost:3000/api/tiendas
const listarTiendas = async (req, res) => {
  try {
    const [tiendas] = await pool.query('SELECT * FROM tiendas ORDER BY id')
    res.status(200).json({
      ok: true,
      total: tiendas.length,
      data: tiendas
    })
  } catch (e) {
    errorServidor(res, e)
  }
}

//GET http://localhost:3000/api/tiendas/1
const obtenerTienda = async (req, res) => {
  try {
    const id = validarId(req, res)
    if (id === null) return

    const [registro] = await pool.execute('SELECT * FROM tiendas WHERE id = ?', [id])
    if (registro.length === 0) {
      return res.status(404).json({
        ok: false,
        message: 'No existe la tienda'
      })
    }

    res.status(200).json({
      ok: true,
      data: registro[0]
    })
  } catch (e) {
    errorServidor(res, e)
  }
}

//POST
const crearTienda = async (req, res) => {
  try {
    const errores = validarCampos(req.body)
    if (errores.length > 0) {
      return res.status(400).json({
        ok: false,
        message: 'Verifique los datos solicitados',
        errores
      })
    }

    const { ciudad, direccion, telefono, responsable, apertura, cierre } = req.body
    const consulta = `INSERT INTO tiendas (ciudad, direccion, telefono, responsable, apertura, cierre)
                      VALUES (?,?,?,?,?,?)`
    const [registro] = await pool.execute(consulta, [
      ciudad.trim(), direccion.trim(), telefono.trim(), responsable.trim(), apertura.trim(), cierre.trim()
    ])

    res.status(201).json({
      ok: true,
      id: registro.insertId
    })
  } catch (e) {
    errorServidor(res, e)
  }
}

//PUT
const actualizarTienda = async (req, res) => {
  try {
    const id = validarId(req, res)
    if (id === null) return

    const errores = validarCampos(req.body)
    if (errores.length > 0) {
      return res.status(400).json({
        ok: false,
        message: 'Verifique los datos solicitados',
        errores
      })
    }

    const { ciudad, direccion, telefono, responsable, apertura, cierre } = req.body
    const consulta = `UPDATE tiendas
                      SET ciudad=?, direccion=?, telefono=?, responsable=?, apertura=?, cierre=?, update_at=NOW()
                      WHERE id=?`
    const [resultado] = await pool.execute(consulta, [
      ciudad.trim(), direccion.trim(), telefono.trim(), responsable.trim(), apertura.trim(), cierre.trim(), id
    ])

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        ok: false,
        message: 'El ID no existe'
      })
    }

    res.status(200).json({
      ok: true,
      filasAfectadas: resultado.affectedRows
    })
  } catch (e) {
    errorServidor(res, e)
  }
}

//DELETE
const eliminarTienda = async (req, res) => {
  try {
    const id = validarId(req, res)
    if (id === null) return

    const [resultado] = await pool.execute('DELETE FROM tiendas WHERE id = ?', [id])
    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        ok: false,
        message: 'El ID no existe'
      })
    }

    res.status(200).json({
      ok: true,
      message: 'Tienda eliminada'
    })
  } catch (e) {
    errorServidor(res, e)
  }
}

module.exports = {
  listarTiendas,
  obtenerTienda,
  crearTienda,
  actualizarTienda,
  eliminarTienda,
}