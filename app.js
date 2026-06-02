// REEMPLAZA ESTA URL por la que te dio Google Sheets (formato TSV)
const SHEET_URL = 'AQUI_TU_URL_DE_GOOGLE_SHEETS_PUBLICADA_EN_TSV';

let productos = [];

// Inicializar la app
document.addEventListener('DOMContentLoaded', () => {
    fetchData();

    // Event Listeners para buscador y filtro
    document.getElementById('searchInput').addEventListener('input', renderCatalog);
    document.getElementById('categoryFilter').addEventListener('change', renderCatalog);
});

async function fetchData() {
    try {
        const response = await fetch(SHEET_URL);
        const data = await response.text();
        parseTSV(data);
    } catch (error) {
        console.error("Error cargando los datos:", error);
        document.getElementById('catalog').innerHTML = '<div class="loading">Error al cargar la base de datos. Verifica tu conexión o el enlace de Google Sheets.</div>';
    }
}

function parseTSV(data) {
    const rows = data.split('\n');
    productos = [];
    const categorias = new Set();

    // Empezamos desde 1 para saltar los encabezados
    for (let i = 1; i < rows.length; i++) {
        const cols = rows[i].split('\t');
        if (cols.length >= 5 && cols[0].trim() !== '') {
            const producto = {
                nombre: cols[0].trim(),
                categoria: cols[1].trim(),
                precio: cols[2].trim(),
                imagen: cols[3].trim(),
                numeroWA: cols[4].trim().replace(/\D/g,'') // Limpia el número
            };
            productos.push(producto);
            categorias.add(producto.categoria);
        }
    }

    llenarFiltros(categorias);
    renderCatalog();
}

function llenarFiltros(categorias) {
    const select = document.getElementById('categoryFilter');
    categorias.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        select.appendChild(option);
    });
}

function renderCatalog() {
    const catalog = document.getElementById('catalog');
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const activeCategory = document.getElementById('categoryFilter').value;

    catalog.innerHTML = '';

    const filtrados = productos.filter(p => {
        const coincideBusqueda = p.nombre.toLowerCase().includes(searchTerm);
        const coincideCategoria = activeCategory === 'Todas' || p.categoria === activeCategory;
        return coincideBusqueda && coincideCategoria;
    });

    if (filtrados.length === 0) {
        catalog.innerHTML = '<div class="loading">No se encontraron componentes.</div>';
        return;
    }

    filtrados.forEach(p => {
        // Generador de mensaje de WhatsApp
        const mensaje = encodeURIComponent(`¡Hola! Estoy interesado en adquirir el ${p.nombre} (Precio listado: $${p.precio}). ¿Aún está disponible?`);
        const waLink = `https://wa.me/${p.numeroWA}?text=${mensaje}`;

        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${p.imagen}" alt="${p.nombre}" class="card-img" onerror="this.src='https://via.placeholder.com/150/15151a/00f0ff?text=NO+IMG'">
            <div class="card-info">
                <div class="card-title">${p.nombre}</div>
                <div class="card-price">$${p.precio}</div>
                <a href="${waLink}" target="_blank" class="btn-wa">Consultar</a>
            </div>
        `;
        catalog.appendChild(card);
    });
}