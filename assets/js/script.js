let tareas = [];
let filtroActual = 'todas';

const inputTarea = document.getElementById('txtTarea');
const btnAgregar = document.getElementById('btnAgregar');
const lista = document.getElementById('listaTareas');
const botonesFiltro = document.querySelectorAll('.filtros button');

// Aquí leo lo que el navegador guardó antes para no perder tus datos al recargar.
function cargarTareas() {
  const guardadas = localStorage.getItem('tareas');
  tareas = guardadas ? JSON.parse(guardadas) : [];
}

// Escribo los cambios en la memoria del navegador para que sigan ahí la próxima vez.
function guardarTareas() {
  localStorage.setItem('tareas', JSON.stringify(tareas));
}

function cargarFiltro() {
  const filtroGuardado = sessionStorage.getItem('filter');
  if (filtroGuardado && ['todas', 'pendientes', 'completadas'].includes(filtroGuardado)) {
    filtroActual = filtroGuardado;
  }
  actualizarEstiloFiltros();
}

function guardarFiltro() {
  sessionStorage.setItem('filter', filtroActual);
}

function actualizarEstiloFiltros() {
  botonesFiltro.forEach(btn => {
    if (btn.getAttribute('data-filtro') === filtroActual) {
      btn.classList.add('filtro-activo');
    } else {
      btn.classList.remove('filtro-activo');
    }
  });
}

// Transformo tu texto en un objeto con su propio ID único y lo añado a mi lista.
function agregarTarea() {
  const texto = inputTarea.value.trim();
  if (texto === '') return;

  const nuevaTarea = {
    id: Date.now(),
    texto: texto,
    completada: false
  };

  tareas.push(nuevaTarea);
  guardarTareas();
  renderizarTareas();
  inputTarea.value = '';
}

// Busco la tarea que tocaste e invierto su estado entre pendiente y completada.
function alternarTarea(id) {
  tareas = tareas.map(t => t.id === id ? { ...t, completada: !t.completada } : t);
  guardarTareas();
  renderizarTareas();
}

// Genero una lista nueva donde dejo por fuera la tarea que decidiste eliminar.
function eliminarTarea(id) {
  tareas = tareas.filter(t => t.id !== id);
  guardarTareas();
  renderizarTareas();
}

// Mi función principal: limpio la pantalla, filtro las tareas y las dibujo desde cero.
function renderizarTareas() {
  lista.innerHTML = '';

  const tareasFiltradas = tareas.filter(t => {
    if (filtroActual === 'pendientes') return !t.completada;
    if (filtroActual === 'completadas') return t.completada;
    return true;
  });

  tareasFiltradas.forEach(t => {
    const li = document.createElement('li');
    if (t.completada) li.classList.add('completada');

    li.innerHTML = `
      <div>
        <button class="btn-completar">${t.completada ? '✅' : '⭕'}</button>
        <span>${t.texto}</span>
      </div>
      <button class="btn-eliminar">✖</button>
    `;

    // Me quedo escuchando los clics en esta fila para saber si debo cambiar su estado o borrarla.
    li.querySelector('.btn-completar').addEventListener('click', () => alternarTarea(t.id));
    li.querySelector('.btn-eliminar').addEventListener('click', () => eliminarTarea(t.id));

    lista.appendChild(li);
  });
}

btnAgregar.addEventListener('click', agregarTarea);

inputTarea.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') agregarTarea();
});

botonesFiltro.forEach(btn => {
  btn.addEventListener('click', () => {
    filtroActual = btn.getAttribute('data-filtro');
    guardarFiltro();
    actualizarEstiloFiltros();
    renderizarTareas();
  });
});

// Este es mi orden de arranque obligatorio cada vez que abres o refrescas la página.
cargarTareas();
cargarFiltro();
renderizarTareas();
