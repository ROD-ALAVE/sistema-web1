// Variables globales
let products = [];
let productoEditandoId = null;
console.log("Los products esta aqui");

// ==================== FUNCIONES PRINCIPALES ====================

// Obtener productos desde el backend
async function obtenerProductos() {
    try {
        const response = await axios.get('http://localhost:8080/api/productos');
        products = response.data;
        console.log(products);
        renderizarTabla();
    } catch (error) {
        console.error('Error al obtener productos:', error);
        alert('Error al cargar productos');
    }
}

// Renderizar tabla de productos
function renderizarTabla() {
    const tbody = document.getElementById('tablaProductos');

    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8">No hay productos registrados</td></tr>';
        return;
    }

    tbody.innerHTML = products.map(product => `
        <tr>
            <td>${product.id}</td>
            <td>${product.icon}</td>
            <td>${product.name}</td>
            <td>${product.spec}</td>
            <td>$${product.price}</td>
            <td>${product.cat}</td>
            <td>${product.badge || '-'}</td>
            <td>
                <button class="btn btn-primary btn-sm w-80 shadow-sm fw-bold fs-8" onclick="mostrarProducto(${product.id})">Editar</button>
                <button class="btn btn-secondary btn-sm w-80 shadow-sm fw-bold fs-8" onclick="eliminarProducto(${product.id})">Eliminar</button>
            </td>
        </tr>
    `).join('');
}

// Renderizar tabla con datos específicos (para filtros y ordenamiento)
function renderizarTablaConDatos(datos) {
    const tbody = document.getElementById('tablaProductos');

    if (datos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8">No hay productos registrados</td></td>';
        return;
    }

    tbody.innerHTML = datos.map(product => `
        <tr>
            <td>${product.id}</td>
            <td>${product.icon}</td>
            <td>${product.name}</td>
            <td>${product.spec}</td>
            <td>$${product.price}</td>
            <td>${product.cat}</td>
            <td>${product.badge || '-'}</td>
            <td>
                <button onclick="mostrarProducto(${product.id})">Editar</button>
                <button onclick="eliminarProducto(${product.id})">Eliminar</button>
            </td>
        </tr>
    `).join('');
}

// ==================== FUNCIONES DE ORDENAMIENTO ====================

// Ordenar productos por nombre (A-Z)
function ordenarAZ() {
    const productsOrdenados = [...products].sort((a, b) => a.name.localeCompare(b.name));
    renderizarTablaConDatos(productsOrdenados);
    console.log('Productos ordenados A-Z');
}

// Ordenar productos por nombre (Z-A)
function ordenarZA() {
    const productsOrdenados = [...products].sort((a, b) => b.name.localeCompare(a.name));
    renderizarTablaConDatos(productsOrdenados);
    console.log('Productos ordenados Z-A');
}

// ==================== FUNCIONES DE FILTRADO ====================

// Filtrar productos por categoría
function filtrarPorCategoria() {
    const selectCat = document.getElementById('searchCat');
    const categoriaSeleccionada = selectCat ? selectCat.value : '';

    if (!products.length) {
        console.warn('No hay productos cargados');
        return;
    }

    if (!categoriaSeleccionada) {
        renderizarTabla();
        console.log('Mostrando todos los productos');
        return;
    }

    const productsFiltrados = products.filter(producto =>
        producto.cat === categoriaSeleccionada
    );

    if (productsFiltrados.length === 0) {
        console.log(`No se encontraron productos en la categoría: ${categoriaSeleccionada}`);
        renderizarTablaConDatos([]);
        alert(`No hay productos en la categoría "${categoriaSeleccionada}"`);
    } else {
        renderizarTablaConDatos(productsFiltrados);
        console.log(`Mostrando ${productsFiltrados.length} productos de la categoría: ${categoriaSeleccionada}`);
    }
}

// Función para buscar productos por nombre
function buscarPorNombre() {
    const searchInput = document.getElementById('searchName');
    const nombreBuscado = searchInput ? searchInput.value.trim().toLowerCase() : '';

    if (!nombreBuscado) {
        alert('Por favor ingrese un nombre para buscar');
        return;
    }

    if (!products.length) {
        console.warn('No hay productos cargados');
        return;
    }

    // Filtrar productos que contengan el nombre buscado (sin distinguir mayúsculas)
    const productsFiltrados = products.filter(producto =>
        producto.name.toLowerCase().includes(nombreBuscado)
    );

    if (productsFiltrados.length === 0) {
        console.log(`No se encontraron productos con el nombre: ${nombreBuscado}`);
        renderizarTablaConDatos([]);
        alert(`No se encontraron productos con el nombre "${nombreBuscado}"`);
    } else {
        renderizarTablaConDatos(productsFiltrados);
        console.log(`Mostrando ${productsFiltrados.length} productos que coinciden con: ${nombreBuscado}`);
    }
}

// ==================== CRUD ====================

// Crear producto (CREATE)
async function crearProducto(event) {
    event.preventDefault();
    event.stopPropagation();

    const productoData = {
        name: document.getElementById('name').value,
        spec: document.getElementById('spec').value,
        price: parseFloat(document.getElementById('price').value),
        cat: document.getElementById('cat').value,
        icon: document.getElementById('icon').value,
        badge: document.getElementById('badge').value
    };

    console.log(`listos para crear el producto:`, productoData);

    try {
        const response = await axios.post('http://localhost:8080/api/productos', productoData);
        console.log('Producto creado:', response.data);
        alert('Producto creado exitosamente');
        limpiarFormulario();
        await obtenerProductos();
        return response.data;
    } catch (error) {
        console.error('Error al crear producto:', error);
        alert('Error al crear producto');
        return null;
    }
}

// Mostrar producto en el formulario para editar
async function mostrarProducto(id) {
    document.getElementById('miDialog').showModal();
    try {
        const response = await axios.get(`http://localhost:8080/api/productos/${id}`);
        const producto = response.data;

        document.getElementById('name').value = producto.name;
        document.getElementById('spec').value = producto.spec;
        document.getElementById('price').value = producto.price;
        document.getElementById('cat').value = producto.cat;
        document.getElementById('icon').value = producto.icon;
        document.getElementById('badge').value = producto.badge;

        document.getElementById('btnGuardar').style.display = 'none';
        document.getElementById('btnActualizar').style.display = 'block';

        productoEditandoId = id;
    } catch (error) {
        console.error('Error al obtener producto:', error);
        alert('Error al cargar el producto para editar');
    }
}

// Actualizar producto (UPDATE)
async function actualizarProducto() {
    if (!productoEditandoId) {
        console.error('No hay producto en edición');
        return;
    }

    const productoModificado = {
        id: productoEditandoId,
        name: document.getElementById('name').value,
        spec: document.getElementById('spec').value,
        price: parseFloat(document.getElementById('price').value),
        cat: document.getElementById('cat').value,
        icon: document.getElementById('icon').value,
        badge: document.getElementById('badge').value
    };

    try {
        await axios.put(`http://localhost:8080/api/productos/${productoEditandoId}`, productoModificado);
        alert('Producto actualizado exitosamente');
        limpiarFormulario();
        await obtenerProductos();
    } catch (error) {
        console.error('Error al actualizar producto:', error);
        alert('Error al actualizar producto');
    }
}

// Eliminar producto (DELETE)
async function eliminarProducto(id) {
    console.log(`listos para eliminar el producto con id: ${id}`);

    if (!confirm('¿Estás seguro de que deseas eliminar este producto?')) return;

    try {
        await axios.delete(`http://localhost:8080/api/productos/${id}`);
        console.log('Producto eliminado:', id);
        alert('Producto eliminado exitosamente');
        await obtenerProductos();
    } catch (error) {
        console.error('Error al eliminar producto:', error);
        alert('Error al eliminar producto');
    }
}

// ==================== FUNCIONES DE UTILIDAD ====================

// Limpiar formulario
function limpiarFormulario() {
    document.getElementById('name').value = '';
    document.getElementById('spec').value = '';
    document.getElementById('price').value = '';
    document.getElementById('cat').value = '';
    document.getElementById('icon').value = '';
    document.getElementById('badge').value = '';

    // Restaurar botones
    document.getElementById('btnGuardar').style.display = 'block';
    document.getElementById('btnActualizar').style.display = 'none';

    // Resetear variable de edición
    productoEditandoId = null;
}

// ==================== EVENT LISTENERS ====================

document.addEventListener('DOMContentLoaded', () => {
    obtenerProductos();

    // Event listeners para búsqueda y filtros
    document.getElementById('btnSearchCat').addEventListener('click', filtrarPorCategoria);
    document.getElementById('btnSearchName').addEventListener('click', buscarPorNombre);

    // Event listeners para ordenamiento
    document.getElementById('btnOrdenarAZ').addEventListener('click', ordenarAZ);
    document.getElementById('btnOrdenarZA').addEventListener('click', ordenarZA);

    // Event listeners para formulario
    document.getElementById('btnGuardar').addEventListener('click', crearProducto);
    document.getElementById('btnActualizar').addEventListener('click', actualizarProducto);
});