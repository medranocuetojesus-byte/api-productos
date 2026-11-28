// app = appliacation
const path = require('path')
const express = require('express')
const routes = require('./routes')

const app = express() // Inicializamos la App

app.use(express.json()) // Comunicacion es json

//Se sirve toda la carpeta "public" (index.html, css, js, pruebas)
app.use(express.static(path.join(__dirname, '..', 'public')))

//Habilitamos las rutas de todos los módulos (index.js)
app.use('/api', routes)
module.exports = app
