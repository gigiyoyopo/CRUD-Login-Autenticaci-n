const API_URL = 'https://5dsm1api.senk.host/api_5dsm1.php';

let contenedor;
let inputBusqueda;

document.addEventListener("DOMContentLoaded", () => {

    contenedor = document.getElementById("contenedor-api");
    inputBusqueda = document.getElementById("buscarId");

    cargarDatos();

    inputBusqueda.addEventListener("keyup", function(e) {
        if (e.key === "Enter") {
            buscarPorId();
        }
    });
});

async function cargarDatos() {
    inputBusqueda.value = "";

    try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error("Error en la API");

        const data = await res.json();
        renderizarCards(data);

    } catch {
        mostrarError();
    }
}

async function buscarPorId() {
    const id = inputBusqueda.value.trim();

    if (!id) {
        cargarDatos();
        return;
    }

    try {
        const res = await fetch(`${API_URL}?id=${id}`);
        if (!res.ok) throw new Error("Error");

        const data = await res.json();

        if (!data || data.mensaje) {
            contenedor.innerHTML = `
                <div class="alert alert-warning">
                    No se encontró el usuario con ID ${id}
                </div>
            `;
            return;
        }

        renderizarCards(Array.isArray(data) ? data : [data]);

    } catch {
        mostrarError();
    }
}

function renderizarCards(miembros) {
    contenedor.innerHTML = '';

    if (!miembros || miembros.length === 0) {
        contenedor.innerHTML = `
            <div class="alert alert-warning">
                No hay datos disponibles
            </div>
        `;
        return;
    }

    miembros.forEach(persona => {

        let habilidadesHTML = '';
        if (persona.habilidades) {
            habilidadesHTML = persona.habilidades
                .split(',')
                .map(h => `<span class="badge bg-dark me-1">${h.trim()}</span>`)
                .join('');
        }

        let username = "usuario";
        if (persona.insta) {
            const partes = persona.insta.split('/').filter(Boolean);
            username = partes[partes.length - 1];
        }

        contenedor.innerHTML += `
            <div class="col-md-4">
                <div class="card h-120 shadow-sm border-0 card-api">

                    <img src="${persona.foto}" 
                         class="card-img-top"
                         alt="${persona.nombre}"
                         onerror="this.src='https://placehold.jp/400x250.png'">

                    <div class="card-body">
                        
                        <div class="d-flex justify-content-between mb-2">
                            <h5 class="fw-bold mb-0">${persona.nombre}</h5>
                            <span class="badge bg-secondary">ID: ${persona.id}</span>
                        </div>

                        <p class="text-muted small">${persona.descripcion}</p>

                        <div class="mb-2">
                            <small class="text-primary fw-bold">Pasatiempo:</small>
                            <div class="small">${persona.pasatiempo || 'N/A'}</div>
                        </div>

                       
                        <div class="mt-2">
                            ${habilidadesHTML}
                        </div>

                    </div>

                    <div class="card-footer bg-white border-0">
                        <a href="${persona.insta}" target="_blank" 
                           class="btn btn-outline-danger w-100 btn-sm">
                            <i class="bi bi-instagram"></i> @${username}
                        </a>
                    </div>

                </div>
            </div>
        `;
    });
}

function mostrarError() {
    contenedor.innerHTML = `
        <div class="alert alert-danger">
            Error al conectar con la API
        </div>
    `;
}

window.buscarPorId = buscarPorId;
window.cargarDatos = cargarDatos;