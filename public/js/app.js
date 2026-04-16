
const API_BASE = 'http://localhost:5000/api';
const ACADEMICO_API = `${API_BASE}/academico`;
const REPOSITORIO_API = `${API_BASE}/repositorio`;

const profesorForm = document.getElementById('profesorForm');
const loadProfesoresBtn = document.getElementById('loadProfesoresBtn');
const profesoresList = document.getElementById('profesoresList');
const profesorFormMessage = document.getElementById('profesorFormMessage');

const tesisForm = document.getElementById('tesisForm');
const loadTesisBtn = document.getElementById('loadTesisBtn');
const tesisList = document.getElementById('tesisList');
const tesisFormMessage = document.getElementById('tesisFormMessage');
const consultarEstadoBtn = document.getElementById('consultarEstadoBtn');
const tesis_id_consulta = document.getElementById('tesis_id_consulta');
const estadoTesisContainer = document.getElementById('estadoTesisContainer');

const tabLinks = document.querySelectorAll('.tab-link');
const tabContents = document.querySelectorAll('.tab-content');


function showMessage(elementId, message, type = 'info') {
  const messageEl = document.getElementById(elementId);
  messageEl.textContent = message;
  messageEl.className = `message show ${type}`;
  
  if (type === 'success') {
    setTimeout(() => {
      messageEl.classList.remove('show');
    }, 5000);
  }
}

function clearForm(form) {
  form.reset();
}

function showLoading(containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
}

function showEmpty(containerId, message = 'No hay datos disponibles') {
  const container = document.getElementById(containerId);
  container.innerHTML = `<div class="empty-message">${message}</div>`;
}

function formatDate(dateString) {
  const options = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString('es-ES', options);
}

tabLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const tabName = link.getAttribute('data-tab');

    tabContents.forEach(tab => tab.classList.remove('active'));
    tabLinks.forEach(l => l.classList.remove('active'));

    document.getElementById(`${tabName}-tab`).classList.add('active');
    link.classList.add('active');
  });
});

profesorForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = {
    id_profesor: parseInt(document.getElementById('prof_id').value),
    nombres: document.getElementById('prof_nombres').value,
    apellidos: document.getElementById('prof_apellidos').value,
    correo: document.getElementById('prof_correo').value || null,
    id_estado: parseInt(document.getElementById('prof_estado').value)
  };

  try {
    const response = await fetch(`${ACADEMICO_API}/profesores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (response.ok) {
      showMessage('profesorFormMessage', '✓ Profesor registrado exitosamente', 'success');
      clearForm(profesorForm);
      loadProfesores(); 
    } else {
      showMessage('profesorFormMessage', `✗ Error: ${result.error}`, 'error');
    }
  } catch (error) {
    console.error('Error:', error);
    showMessage('profesorFormMessage', '✗ Error al registrar profesor', 'error');
  }
});

async function loadProfesores() {
  showLoading('profesoresList');

  try {
    const response = await fetch(`${ACADEMICO_API}/profesores`);
    const profesores = await response.json();

    if (profesores.length === 0) {
      showEmpty('profesoresList', 'No hay profesores registrados');
      return;
    }

    let html = '';
    profesores.forEach(profesor => {
      const estado = getEstadoProfesor(profesor.id_estado);
      html += `
        <div class="card">
          <div class="card-header">
            <div class="card-title">${profesor.nombres} ${profesor.apellidos}</div>
            <span class="card-meta"><span>${estado}</span></span>
          </div>
          <div class="card-body">
            <p><strong>ID Profesor:</strong> ${profesor.id_profesor}</p>
            <p><strong>Correo:</strong> ${profesor.correo || 'N/A'}</p>
          </div>
          <div class="card-footer">
            <button class="btn btn-secondary" onclick="loadTitulosProfesor(${profesor.id_profesor})">
              Ver Títulos
            </button>
          </div>
        </div>
      `;
    });

    document.getElementById('profesoresList').innerHTML = html;
  } catch (error) {
    console.error('Error:', error);
    showEmpty('profesoresList', 'Error al cargar profesores');
  }
}

function getEstadoProfesor(id_estado) {
  const estados = {
    1: 'Activo',
    2: 'Inactivo',
    3: 'Licencia',
    4: 'Jubilado'
  };
  return estados[id_estado] || 'Desconocido';
}

async function loadTitulosProfesor(id_profesor) {
  try {
    const response = await fetch(`${ACADEMICO_API}/profesores/${id_profesor}/titulos`);
    const titulos = await response.json();

    let html = '<div style="margin-top: 1rem;">';
    if (titulos.length === 0) {
      html += '<p style="color: #999;">Este profesor no tiene títulos registrados.</p>';
    } else {
      html += '<h4 style="margin-bottom: 1rem;">Títulos Académicos:</h4><ul style="list-style: none;">';
      titulos.forEach(titulo => {
        html += `
          <li style="padding: 0.5rem 0; border-bottom: 1px solid #eee;">
            <strong>${titulo.nombre_titulo}</strong><br>
            <small style="color: #666;">
              ${titulo.institucion || 'N/A'} - ${titulo.anio_obtencion || 'N/A'}
            </small>
          </li>
        `;
      });
      html += '</ul>';
    }
    html += '</div>';

    alert(html);
  } catch (error) {
    console.error('Error:', error);
    alert('Error al cargar títulos');
  }
}

loadProfesoresBtn.addEventListener('click', loadProfesores);

tesisForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const autoresString = document.getElementById('tesis_autores').value;
  const autores = autoresString ? autoresString.split(',').map(a => a.trim()) : [];

  const data = {
    titulo: document.getElementById('tesis_titulo').value,
    id_tutor_principal: parseInt(document.getElementById('tesis_tutor').value),
    id_cotutor: document.getElementById('tesis_cotutor').value ? parseInt(document.getElementById('tesis_cotutor').value) : null,
    archivo_adjunto_url: document.getElementById('tesis_archivo').value || null,
    id_estado_tesis: 1, 
    autores: autores
  };

  try {
    const response = await fetch(`${REPOSITORIO_API}/tesis`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (response.ok) {
      showMessage('tesisFormMessage', '✓ Tesis registrada exitosamente', 'success');
      clearForm(tesisForm);
      loadTesis(); 
    } else {
      showMessage('tesisFormMessage', `✗ Error: ${result.error}`, 'error');
    }
  } catch (error) {
    console.error('Error:', error);
    showMessage('tesisFormMessage', '✗ Error al registrar tesis', 'error');
  }
});

async function loadTesis() {
  showLoading('tesisList');

  try {
    const response = await fetch(`${REPOSITORIO_API}/tesis`);
    const tesisList_data = await response.json();

    if (tesisList_data.length === 0) {
      showEmpty('tesisList', 'No hay tesis registradas');
      return;
    }

    let html = '';
    tesisList_data.forEach(tesis => {
      const estado = getEstadoTesis(tesis.id_estado_tesis);
      html += `
        <div class="card">
          <div class="card-header">
            <div class="card-title">${tesis.titulo}</div>
            <span class="card-meta"><span>${estado}</span></span>
          </div>
          <div class="card-body">
            <p><strong>ID Tesis:</strong> ${tesis.id_tesis}</p>
            <p><strong>Tutor Principal:</strong> ${tesis.id_tutor_principal}</p>
            ${tesis.id_cotutor ? `<p><strong>Cotutor:</strong> ${tesis.id_cotutor}</p>` : ''}
            <p><strong>Autores:</strong> ${tesis.autores || 'N/A'}</p>
            <p><strong>Fecha Inicio:</strong> ${formatDate(tesis.fecha_inicio)}</p>
            ${tesis.archivo_adjunto_url ? `<p><strong>Archivo:</strong> <a href="${tesis.archivo_adjunto_url}" target="_blank">${tesis.archivo_adjunto_url}</a></p>` : ''}
          </div>
          <div class="card-footer">
            <button class="btn btn-secondary" onclick="loadHistorialTesis(${tesis.id_tesis})">
              Ver Historial
            </button>
            <button class="btn btn-secondary" onclick="mostrarFormCambioEstado(${tesis.id_tesis})">
              Cambiar Estado
            </button>
          </div>
        </div>
      `;
    });

    document.getElementById('tesisList').innerHTML = html;
  } catch (error) {
    console.error('Error:', error);
    showEmpty('tesisList', 'Error al cargar tesis');
  }
}

function getEstadoTesis(id_estado) {
  const estados = {
    1: 'Activa',
    2: 'En Revisión',
    3: 'Aprobada',
    4: 'Rechazada',
    5: 'Completada'
  };
  return estados[id_estado] || 'Desconocido';
}

async function loadHistorialTesis(id_tesis) {
  try {
    const response = await fetch(`${REPOSITORIO_API}/tesis/${id_tesis}/historial`);
    const historial = await response.json();

    let html = '<h4 style="margin-bottom: 1rem;">Historial de Estados:</h4>';
    
    if (historial.length === 0) {
      html += '<p style="color: #999;">No hay historial disponible.</p>';
    } else {
      html += `
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background-color: #667eea; color: white;">
              <th style="padding: 0.75rem; text-align: left;">Estado</th>
              <th style="padding: 0.75rem; text-align: left;">Fecha Cambio</th>
            </tr>
          </thead>
          <tbody>
      `;
      
      historial.forEach(registro => {
        html += `
          <tr style="border-bottom: 1px solid #ddd;">
            <td style="padding: 0.75rem;">${getEstadoTesis(registro.id_estado_tesis)}</td>
            <td style="padding: 0.75rem;">${formatDate(registro.fecha_cambio)}</td>
          </tr>
        `;
      });
      
      html += '</tbody></table>';
    }

    const modal = createModal('Historial de Tesis #' + id_tesis, html);
    document.body.appendChild(modal);
  } catch (error) {
    console.error('Error:', error);
    alert('Error al cargar historial');
  }
}

function mostrarFormCambioEstado(id_tesis) {
  const html = `
    <div style="padding: 1rem;">
      <label for="nuevo_estado" style="display: block; margin-bottom: 0.5rem; font-weight: 600;">
        Nuevo Estado:
      </label>
      <select id="nuevo_estado" style="width: 100%; padding: 0.75rem; margin-bottom: 1rem; border: 1px solid #ddd; border-radius: 4px;">
        <option value="">Seleccionar...</option>
        <option value="1">Activa</option>
        <option value="2">En Revisión</option>
        <option value="3">Aprobada</option>
        <option value="4">Rechazada</option>
        <option value="5">Completada</option>
      </select>
      <button onclick="cambiarEstadoTesis(${id_tesis})" class="btn btn-primary" style="width: 100%; margin-bottom: 0.5rem;">
        Cambiar Estado
      </button>
      <button onclick="cerrarModals()" class="btn btn-secondary" style="width: 100%;">
        Cancelar
      </button>
    </div>
  `;

  const modal = createModal('Cambiar Estado de Tesis #' + id_tesis, html);
  document.body.appendChild(modal);
}

async function cambiarEstadoTesis(id_tesis) {
  const nuevoEstado = document.getElementById('nuevo_estado').value;

  if (!nuevoEstado) {
    alert('Seleccione un estado');
    return;
  }

  try {
    const response = await fetch(`${REPOSITORIO_API}/historial/cambiar-estado`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id_tesis: id_tesis,
        id_estado_tesis: parseInt(nuevoEstado)
      })
    });

    const result = await response.json();

    if (response.ok) {
      alert('✓ Estado actualizado exitosamente');
      cerrarModals();
      loadTesis();
    } else {
      alert(`✗ Error: ${result.error}`);
    }
  } catch (error) {
    console.error('Error:', error);
    alert('✗ Error al cambiar estado');
  }
}

consultarEstadoBtn.addEventListener('click', async () => {
  const id_tesis = tesis_id_consulta.value;

  if (!id_tesis) {
    alert('Ingrese un ID de tesis');
    return;
  }

  try {
    const response = await fetch(`${REPOSITORIO_API}/tesis/${id_tesis}`);
    const tesis = await response.json();

    if (!response.ok || !tesis) {
      showMessage('estadoTesisContainer', 'Tesis no encontrada', 'error');
      return;
    }

    const estado = getEstadoTesis(tesis.id_estado_tesis);
    let html = `
      <div class="card" style="margin-top: 1.5rem;">
        <div class="card-header">
          <div class="card-title">${tesis.titulo}</div>
          <span class="card-meta"><span>${estado}</span></span>
        </div>
        <div class="card-body">
          <p><strong>ID Tesis:</strong> ${tesis.id_tesis}</p>
          <p><strong>Tutor Principal:</strong> ${tesis.id_tutor_principal}</p>
          ${tesis.id_cotutor ? `<p><strong>Cotutor:</strong> ${tesis.id_cotutor}</p>` : ''}
          <p><strong>Autores:</strong> ${tesis.autores || 'N/A'}</p>
          <p><strong>Fecha Inicio:</strong> ${formatDate(tesis.fecha_inicio)}</p>
          <p><strong>Estado:</strong> <strong style="color: #667eea;">${estado}</strong></p>
        </div>
        <div class="card-footer">
          <button class="btn btn-secondary" onclick="loadHistorialTesis(${tesis.id_tesis})">
            Ver Historial
          </button>
          <button class="btn btn-secondary" onclick="mostrarFormCambioEstado(${tesis.id_tesis})">
            Cambiar Estado
          </button>
        </div>
      </div>
    `;

    estadoTesisContainer.innerHTML = html;
  } catch (error) {
    console.error('Error:', error);
    showMessage('estadoTesisContainer', 'Error al consultar tesis', 'error');
  }
});

loadTesisBtn.addEventListener('click', loadTesis);

function createModal(title, content) {
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
  `;

  modal.innerHTML = `
    <div style="
      background: white;
      border-radius: 8px;
      max-width: 600px;
      width: 90%;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    ">
      <div style="
        padding: 1.5rem;
        border-bottom: 2px solid #667eea;
        display: flex;
        justify-content: space-between;
        align-items: center;
      ">
        <h3 style="margin: 0; color: #333;">${title}</h3>
        <button onclick="cerrarModals()" style="
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: #999;
        ">×</button>
      </div>
      <div style="padding: 1.5rem;">
        ${content}
      </div>
    </div>
  `;

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      cerrarModals();
    }
  });

  return modal;
}

function cerrarModals() {
  const modals = document.querySelectorAll('.modal');
  modals.forEach(modal => modal.remove());
}

document.addEventListener('DOMContentLoaded', () => {
  console.log('✓ Aplicación cargada correctamente');
  loadProfesores();
  loadTesis();
});
