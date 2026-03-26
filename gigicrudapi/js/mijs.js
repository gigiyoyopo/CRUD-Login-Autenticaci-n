const USERS_ENDPOINT = "http://localhost/bd_5dsm1/php/miapi.php";

const $ = (sel) => document.querySelector(sel);

const outputEl = $("#output");
const tbodyEl = $("#userTbody");
const contenedor = document.getElementById("contenedor-api");
const toast = new bootstrap.Toast($("#toast"), { delay: 2500 });

function showToast(msg) {
    $("#toastBody").textContent = msg;
    $("#toastTime").textContent = new Date().toLocaleTimeString();
    toast.show();
}

function setOutput(data) {
    outputEl.textContent = JSON.stringify(data, null, 2);
}

document.addEventListener("DOMContentLoaded", () => {
    $("#btnUpdate").disabled = true;
});

function getFormData() {
    return {
        nombre: $("#name").value.trim(),
        email: $("#email").value.trim(),
        telefono: $("#telefono").value.trim()
    };
}

function getId() {
    return $("#userId").value.trim();
}

function clearForm() {
    $("#userId").value = "";
    $("#name").value = "";
    $("#email").value = "";
    $("#telefono").value = "";
    outputEl.textContent = "{ }";
    if (contenedor) contenedor.innerHTML = "";
}

function setBusy(isBusy) {
    ["#btnCreate","#btnUpdate","#btnGet","#btnRefresh","#btnDelete"]
    .forEach(s => $(s).disabled = isBusy);
}

async function requestJSON(body) {
    const res = await fetch(USERS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    });
    return res.json();
}

// ================= CRUD =================

// CREATE
async function createUser() {
    const data = { ...getFormData(), typerequest: "createusuario" };

    if (!data.nombre) return showToast("Nombre requerido");

    setBusy(true);
    try {
        const res = await requestJSON(data);
        setOutput(res);

        if (res.status === "success") {
            showToast("Registrado");
            loadUsers();
        }
    } finally {
        setBusy(false);
    }
}

// GET
async function getUsers() {
    const id = getId();

    if (!id) return loadUsers();

    setBusy(true);
    try {
        const res = await requestJSON({
            typerequest: "getusuario_by_id",
            id
        });

        setOutput(res);

        if (res.id) {
            $("#name").value = res.nombre;
            $("#email").value = res.email;
            $("#telefono").value = res.telefono;

            $("#btnUpdate").disabled = false;
            showToast("Usuario cargado");
        }
    } finally {
        setBusy(false);
    }
}

// UPDATE
async function updateUser() {
    const data = {
        ...getFormData(),
        id: getId(),
        typerequest: "updateusuario"
    };

    if (!data.id) return showToast("ID requerido");

    const res = await requestJSON(data);
    setOutput(res);

    if (res.status === "success") {
        showToast("Actualizado");
        loadUsers();
    }
}

// DELETE
async function deleteUser() {
    const id = getId();
    if (!id) return showToast("ID requerido");

    const res = await requestJSON({
        typerequest: "deleteusuario",
        id
    });

    setOutput(res);

    if (res.status === "success") {
        showToast("Eliminado");
        loadUsers();
        clearForm();
    }
}

// LIST
async function loadUsers() {
    const users = await requestJSON({ typerequest: "getusuarios" });

    tbodyEl.innerHTML = users.map(u => `
        <tr>
            <td>${u.id}</td>
            <td>${u.nombre}</td>
            <td>${u.email}</td>
            <td>${u.telefono}</td>
        </tr>
    `).join("");
}

// ================= COPIAR =================

$("#btnCopy").addEventListener("click", () => {
    navigator.clipboard.writeText(outputEl.textContent);
    showToast("JSON copiado");
});

// ================= APIs =================

// POKE API (única versión limpia)
$("#btnPoke").addEventListener("click", async () => {

    const contenedor = document.getElementById("contenedor-api");
    contenedor.innerHTML = "";

    try {
        const res = await fetch("https://pokeapi.co/api/v2/pokemon?limit=12");

        if (!res.ok) throw new Error("Error POKE API");

        const data = await res.json();

        for (let p of data.results) {

            try {
                const detalle = await fetch(p.url);
                const poke = await detalle.json();

                contenedor.innerHTML += `
    <div class="col-6 col-md-4 col-lg-3 mb-4">
        <div class="poke-card">
                <div class="card h-100 shadow-sm poke-card poke-click" 
             data-json='${JSON.stringify(poke)}'
             style="cursor:pointer;">
             
            <div class="poke-img">
                <img src="${poke.sprites.other['official-artwork'].front_default || poke.sprites.front_default}">
            </div>

            <div class="poke-name">${poke.name}</div>

            <div class="poke-sub">
                Pokémon #${poke.id}
            </div>

            <div>
                ${poke.types.map(t => 
                    `<span class="poke-badge">${t.type.name}</span>`
                ).join("")}
            </div>

            <div class="poke-extra">
                HP: ${poke.stats[0].base_stat}
            </div>

        </div>
    </div>
`;

                contenedor.lastElementChild.querySelector(".card")
                .addEventListener("click", () => {
                    setOutput(poke);
                });

            } catch (e) {
                console.error("Error detalle pokemon", e);
            }
        }
        document.querySelectorAll(".poke-click").forEach(card => {
    card.addEventListener("click", () => {
        const data = JSON.parse(card.dataset.json);
        setOutput(data);
        showToast("JSON del Pokémon mostrado");
    });
});

        showToast("POKE API cargada");

    } catch (error) {
        console.error(error);
        showToast("Error POKE API");
    }
});

async function cargarApi5DSM1() {

const contenedor = document.getElementById("contenedor-api");
    contenedor.innerHTML = "";

    try {
        const res = await fetch("https://5dsm1api.senk.host/api_5dsm1.php");
        const data = await res.json();

        if (!data || data.length === 0) {
            contenedor.innerHTML = `
                <div class="alert alert-warning">
                    No hay datos disponibles
                </div>
            `;
            return;
        }

        data.forEach(persona => {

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
                    <div class="card h-120 shadow-sm border-0 card-api api5-click" 
                         data-json='${JSON.stringify(persona)}'
                         style="cursor:pointer;">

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

        // CLICK → JSON
        document.querySelectorAll(".api5-click").forEach(card => {
            card.addEventListener("click", (e) => {

                // Evitar que el click en el botón de instagram dispare JSON
                if (e.target.closest("a")) return;

                const data = JSON.parse(card.dataset.json);
                setOutput(data);
                showToast("JSON API 5DSM1");
            });
        });

    } catch (error) {
        console.error(error);
        contenedor.innerHTML = `
            <div class="alert alert-danger">
                Error al conectar con la API
            </div>
        `;
    }
}

// API 5DSM1 (corregida)
$("#btnApi5").addEventListener("click", () => {
    cargarApi5DSM1();
});

// ================= EVENTOS =================

$("#btnCreate").addEventListener("click", createUser);
$("#btnGet").addEventListener("click", getUsers);
$("#btnUpdate").addEventListener("click", updateUser);
$("#btnDelete").addEventListener("click", deleteUser);
$("#btnRefresh").addEventListener("click", loadUsers);
$("#btnClear").addEventListener("click", clearForm);

// ================= INACTIVIDAD =================

let tiempoMax = 30;
let tiempoRestante = tiempoMax;

function resetTimer() {
    tiempoRestante = tiempoMax;
}

document.addEventListener("mousemove", resetTimer);
document.addEventListener("scroll", resetTimer);
document.addEventListener("keydown", resetTimer);
document.addEventListener("click", resetTimer);

setInterval(() => {
    tiempoRestante--;

    const contador = $("#contadorInactividad");
    if (contador) contador.innerText = tiempoRestante;

    if (tiempoRestante <= 0) cerrarSesion();
}, 1000);

function cerrarSesion() {
    showToast("Sesión cerrada por inactividad");

    setTimeout(() => {
        window.location.href = "http://localhost:5093/Login";
    }, 1000);
}