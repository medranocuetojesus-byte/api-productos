const API = '/api/tiendas'

//Gestión del DOM
const formTienda = document.getElementById('formTienda')
const formBuscar = document.getElementById('formBuscar')
const cuerpoTabla = document.getElementById('cuerpoTabla')
const mensaje = document.getElementById('mensaje')
const tituloFormulario = document.getElementById('tituloFormulario')

const campoID = document.getElementById('id')
const ciudad = document.getElementById('ciudad')
const direccion = document.getElementById('direccion')
const telefono = document.getElementById('telefono')
const responsable = document.getElementById('responsable')
const apertura = document.getElementById('apertura')
const cierre = document.getElementById('cierre')
const cancelar = document.getElementById('cancelar')

const buscarId = document.getElementById('buscarId')
const mostrarTodos = document.getElementById('mostrarTodos')

//Evita que un dato con HTML se interprete como código
function escapar(valor) {
  return String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

//MySQL envía HH:MM:SS -> mostramos HH:MM
const hora = (valor) => String(valor ?? '').slice(0, 5)

//Mensajes para el usuario
function mostrarMensaje(texto, tipo = 'success') {
  mensaje.innerHTML = `<div class="alert alert-${tipo}">${escapar(texto)}</div>`
  setTimeout(() => { mensaje.innerHTML = '' }, 4000)
}

//Dibuja la tabla
function dibujarTabla(tiendas) {
  if (tiendas.length === 0) {
    cuerpoTabla.innerHTML = `<tr><td colspan='8' class='text-center'>No hay tiendas</td></tr>`
    return
  }

  cuerpoTabla.innerHTML = tiendas.map(t => `
    <tr>
      <td>${escapar(t.id)}</td>
      <td>${escapar(t.ciudad)}</td>
      <td>${escapar(t.direccion)}</td>
      <td>${escapar(t.telefono)}</td>
      <td>${escapar(t.responsable)}</td>
      <td>${escapar(hora(t.apertura))}</td>
      <td>${escapar(hora(t.cierre))}</td>
      <td>
        <button type='button' onclick='editarTienda(${Number(t.id)})' class='btn-sm btn-solid theme-primary'>Editar</button>
        <button type='button' onclick='eliminarTienda(${Number(t.id)})' class='btn-sm btn-outline theme-danger'>Eliminar</button>
      </td>
    </tr>
  `).join('')
}

//Carga una tienda en el formulario para editarla
async function editarTienda(id) {
  try {
    const respuesta = await fetch(`${API}/${id}`)
    const resultado = await respuesta.json()

    if (!resultado.ok) {
      mostrarMensaje('El ID no corresponde a ninguna tienda', 'danger')
      return
    }

    const tienda = resultado.data
    campoID.value = tienda.id
    ciudad.value = tienda.ciudad
    direccion.value = tienda.direccion
    telefono.value = tienda.telefono
    responsable.value = tienda.responsable
    apertura.value = hora(tienda.apertura)
    cierre.value = hora(tienda.cierre)
    tituloFormulario.textContent = `Editando tienda #${tienda.id}`
    ciudad.focus()
  } catch (e) {
    console.error(e)
    mostrarMensaje('No se pudo conectar con el servidor', 'danger')
  }
}

async function eliminarTienda(id) {
  if (!confirm('¿Está seguro de eliminar?')) return

  try {
    const respuesta = await fetch(`${API}/${id}`, { method: 'DELETE' })
    const resultado = await respuesta.json()

    if (!resultado.ok) {
      mostrarMensaje(resultado.message || 'No se pudo eliminar', 'danger')
      return
    }

    if (campoID.value === String(id)) limpiarFormulario()
    mostrarMensaje('Tienda eliminada')
    cargarTiendas()
  } catch (e) {
    console.error(e)
    mostrarMensaje('No se pudo conectar con el servidor', 'danger')
  }
}

async function cargarTiendas() {
  try {
    const respuesta = await fetch(API)
    const resultado = await respuesta.json()
    dibujarTabla(resultado.data)
  } catch (e) {
    console.error(e)
    mostrarMensaje('No se pudo conectar con el servidor', 'danger')
  }
}

function limpiarFormulario() {
  formTienda.reset()
  campoID.value = ''
  tituloFormulario.textContent = 'Nueva tienda'
}

//Registrar o actualizar
async function guardarTienda() {
  const tienda = {
    ciudad: ciudad.value,
    direccion: direccion.value,
    telefono: telefono.value,
    responsable: responsable.value,
    apertura: apertura.value,
    cierre: cierre.value
  }

  try {
    const editando = campoID.value !== ''
    const url = editando ? `${API}/${campoID.value}` : API
    const metodo = editando ? 'PUT' : 'POST'

    const respuesta = await fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tienda)
    })
    const resultado = await respuesta.json()

    if (!resultado.ok) {
      const detalle = resultado.errores ? ': ' + resultado.errores.join('. ') : ''
      mostrarMensaje((resultado.message || 'No se pudo guardar la tienda') + detalle, 'danger')
      return
    }

    mostrarMensaje(editando ? 'Tienda actualizada' : 'Tienda registrada')
    limpiarFormulario()
    cargarTiendas()
    ciudad.focus()
  } catch (e) {
    console.error(e)
    mostrarMensaje('No se pudo conectar con el servidor', 'danger')
  }
}

//Búsqueda por ID
async function buscarTienda(id) {
  try {
    const respuesta = await fetch(`${API}/${encodeURIComponent(id)}`)
    const resultado = await respuesta.json()

    if (!respuesta.ok) {
      dibujarTabla([])
      return
    }

    dibujarTabla([resultado.data])
  } catch (e) {
    console.error(e)
    mostrarMensaje('No se pudo conectar con el servidor', 'danger')
  }
}

formBuscar.addEventListener('submit', function (e) {
  e.preventDefault()
  buscarTienda(buscarId.value.trim())
})

formTienda.addEventListener('submit', function (e) {
  e.preventDefault()
  const editando = campoID.value !== ''
  if (!confirm(editando ? '¿Está seguro de actualizar la tienda?' : '¿Está seguro de registrar la tienda?')) return
  guardarTienda()
})

cancelar.addEventListener('click', limpiarFormulario)

mostrarTodos.addEventListener('click', function () {
  buscarId.value = ''
  cargarTiendas()
})

cargarTiendas()