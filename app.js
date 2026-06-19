const API_URL = "http://localhost:8080/api/vehiculos";

// Ejecutar inmediatamente al cargar la página para listar la flota existente
document.addEventListener("DOMContentLoaded", () => {
    listarTodos();
    
    // Manejar el envío del formulario (Crear o Actualizar)
    document.getElementById("vehiculo-form").addEventListener("submit", function(e) {
        e.preventDefault();
        guardarVehiculo();
    });
});

// 1. LISTAR TODOS (GET)
async function listarTodos() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Error al obtener los datos de la flota.");
        
        const vehiculos = await response.json();
        const tbody = document.getElementById("vehiculos-tabla-body");
        tbody.innerHTML = "";

        if (vehiculos.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No hay vehículos registrados en la flota.</td></tr>`;
            return;
        }

        vehiculos.forEach(v => {
            tbody.innerHTML += `
                <tr>
                    <td><strong>${v.id}</strong></td>
                    <td>${v.modelo}</td>
                    <td>${v.categoria}</td>
                    <td>${v.descripcion || '<span style="color:gray;">N/A</span>'}</td>
                    <td>$${v.precioPorDia.toFixed(2)}</td>
                    <td>${v.unidadesDisponibles}</td>
                    <td class="actions-cell">
                        <button onclick="cargarParaEditar(${JSON.stringify(v).replace(/"/g, '&quot;')})" class="btn btn-info" style="padding:4px 8px; font-size:0.8rem;">Editar</button>
                        <button onclick="eliminarVehiculo(${v.id})" class="btn btn-danger" style="padding:4px 8px; font-size:0.8rem;">Eliminar</button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        alert("Error en el servidor: " + error.message);
    }
}

// 2. BUSCAR POR ID (GET /id)
async function buscarPorId() {
    const id = document.getElementById("buscar-id").value;
    const resultadoDiv = document.getElementById("resultado-busqueda");
    
    if (!id) {
        alert("Por favor, ingrese un ID válido.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`);
        const data = await response.json();
        resultadoDiv.style.display = "block";

        if (!response.ok) {
            resultadoDiv.innerHTML = `<span style="color:var(--danger-color);">❌ ${data.error || "Vehículo no encontrado"}</span>`;
            return;
        }

        resultadoDiv.innerHTML = `
            <span style="color:var(--success-color); font-weight:bold;">✔ Vehículo Encontrado:</span><br>
            <strong>ID:</strong> ${data.id} | <strong>Modelo:</strong> ${data.modelo} | 
            <strong>Categoría:</strong> ${data.categoria} | <strong>Precio/Día:</strong> $${data.precioPorDia} | 
            <strong>Disponibles:</strong> ${data.unidadesDisponibles}
        `;
    } catch (error) {
        alert("Error al procesar la búsqueda.");
    }
}

// 3. CREAR (POST) Y ACTUALIZAR (PUT /id)
async function guardarVehiculo() {
    const id = document.getElementById("vehiculoId").value;
    
    const vehiculoData = {
        modelo: document.getElementById("modelo").value,
        categoria: document.getElementById("categoria").value,
        descripcion: document.getElementById("descripcion").value,
        precioPorDia: parseFloat(document.getElementById("precioPorDia").value),
        unidadesDisponibles: parseInt(document.getElementById("unidadesDisponibles").value)
    };

    const esEdicion = id !== "";
    const url = esEdicion ? `${API_URL}/${id}` : API_URL;
    const metodo = esEdicion ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: metodo,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(vehiculoData)
        });

        const data = await response.json();

        if (!response.ok) {
            // Manejar errores de validación de Spring Boot (@Valid)
            let mensajeError = "Errores de validación:\n";
            if (typeof data === 'object') {
                Object.entries(data).forEach(([campo, msg]) => {
                    mensajeError += `- ${campo}: ${msg}\n`;
                });
            } else {
                mensajeError += data.error || "Ocurrió un error inesperado.";
            }
            alert(mensajeError);
            return;
        }

        alert(esEdicion ? "¡Vehículo actualizado con éxito!" : "¡Vehículo registrado con éxito!");
        limpiarFormulario();
        listarTodos();
    } catch (error) {
        alert("Error de red o servidor al guardar.");
    }
}

// 4. ELIMINAR (DELETE /id)
async function eliminarVehiculo(id) {
    if (!confirm(`¿Está seguro de que desea eliminar el vehículo con ID ${id}?`)) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        const data = await response.json();

        if (response.ok) {
            alert(data.mensaje || "Eliminado correctamente.");
            listarTodos();
        } else {
            alert(data.error || "No se pudo eliminar el vehículo.");
        }
    } catch (error) {
        alert("Error al intentar conectar con la API de eliminación.");
    }
}

// FUNCIONES AUXILIARES DE CONTROL DE FLUJO

function cargarParaEditar(vehiculo) {
    document.getElementById("form-title").innerText = "Modificar Vehículo existente (ID: " + vehiculo.id + ")";
    document.getElementById("vehiculoId").value = vehiculo.id;
    document.getElementById("modelo").value = vehiculo.modelo;
    document.getElementById("categoria").value = vehiculo.categoria;
    document.getElementById("descripcion").value = vehiculo.descripcion || "";
    document.getElementById("precioPorDia").value = vehiculo.precioPorDia;
    document.getElementById("unidadesDisponibles").value = vehiculo.unidadesDisponibles;
    
    document.getElementById("btn-submit").innerText = "Actualizar Cambios";
    document.getElementById("btn-cancelar").style.display = "inline-block";
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function limpiarFormulario() {
    document.getElementById("form-title").innerText = "Registrar Nuevo Vehículo";
    document.getElementById("vehiculoId").value = "";
    document.getElementById("vehiculo-form").reset();
    document.getElementById("btn-submit").innerText = "Guardar Vehículo";
    document.getElementById("btn-cancelar").style.display = "none";
}