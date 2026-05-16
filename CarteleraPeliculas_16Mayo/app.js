const API_URL = 'http://52.171.58.51:8080/api/cartelera';

const contenedor = document.getElementById('contenedorPeliculas');
const statusEl = document.getElementById('status');
const searchEl = document.getElementById('search');
const modal = document.getElementById('modal');
const themeToggle = document.getElementById('themeToggle');

let moviesData = [];

function showStatus(msg, isError = false) {
    if (!statusEl) return;

    statusEl.textContent = msg;
    statusEl.style.color = isError ? 'crimson' : '';
}

function escapeHtml(s) {
    if (!s) return '';

    return String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

function createCard(movie) {

    const title = movie.Title || movie.titulo || 'Sin título';

    const poster =
        movie.Poster ||
        movie.poster ||
        movie.imagen ||
        'https://via.placeholder.com/300x450?text=No+Image';

    const desc =
        movie.description ||
        movie.Description ||
        movie.descripcion ||
        'Sin descripción';

    const meta = `
        ${movie.Year || ''}
        ${movie.Type ? '• ' + movie.Type : ''}
        ${movie.Ubication ? '• ' + movie.Ubication : ''}
    `;

    const card = document.createElement('article');
    card.className = 'card';

    card.innerHTML = `
        <div class="card-thumb">
            <img 
                loading="lazy"
                src="${escapeHtml(poster)}"
                alt="${escapeHtml(title)}"
            />
        </div>

        <div class="card-body">
            <h3>${escapeHtml(title)}</h3>

            <p class="meta">
                ${escapeHtml(meta)}
            </p>

            <p class="desc">
                ${escapeHtml(desc).slice(0, 250)}
                ${desc.length > 250 ? '...' : ''}
            </p>
        </div>
    `;

    card.addEventListener('click', () => openModal(movie));

    return card;
}

function renderMovies(list) {

    contenedor.innerHTML = '';

    if (!Array.isArray(list) || list.length === 0) {
        contenedor.innerHTML = '<p>No se encontraron películas.</p>';
        return;
    }

    const frag = document.createDocumentFragment();

    list.forEach(movie => {
        frag.appendChild(createCard(movie));
    });

    contenedor.appendChild(frag);

    // tiny staggered reveal animation
    const cards = contenedor.querySelectorAll('.card');
    cards.forEach((c, i) => {
        setTimeout(() => c.classList.add('show'), i * 60);
    });
}

function openModal(movie) {

    const title = movie.Title || movie.titulo || 'Sin título';

    const poster =
        movie.Poster ||
        movie.poster ||
        movie.imagen ||
        'https://via.placeholder.com/400x600?text=No+Image';

    const desc =
        movie.description ||
        movie.descripcion ||
        'Sin descripción';

    const meta = `
        ${movie.Year || ''}
        ${movie.Type ? '• ' + movie.Type : ''}
        ${movie.Ubication ? '• ' + movie.Ubication : ''}
    `;

    document.getElementById('modal-img').src = poster;
    document.getElementById('modal-img').alt = title;

    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-meta').textContent = meta;
    document.getElementById('modal-desc').textContent = desc;

    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
}

document.addEventListener('click', e => {
    if (
        e.target.matches('[data-close]') ||
        e.target.closest('.modal-close')
    ) {
        closeModal();
    }
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        closeModal();
    }
});

function applyFilter(q) {

    if (!q) {
        renderMovies(moviesData);
        return;
    }

    q = q.toLowerCase();

    const filtered = moviesData.filter(m => {

        const title = (m.Title || m.titulo || '')
            .toString()
            .toLowerCase();

        const type = (m.Type || '')
            .toString()
            .toLowerCase();

        const ubic = (m.Ubication || m.Ubicacion || '')
            .toString()
            .toLowerCase();

        return (
            title.includes(q) ||
            type.includes(q) ||
            ubic.includes(q)
        );
    });

    renderMovies(filtered);
}

if (searchEl) {
    searchEl.addEventListener('input', e => {
        applyFilter(e.target.value);
    });
}

async function cargarPeliculas() {

    showStatus('Cargando cartelera...');

    try {

        const res = await fetch(API_URL);

        if (!res.ok) {
            throw new Error('Status ' + res.status);
        }

        const data = await res.json();

        moviesData = Array.isArray(data) ? data : [];

        renderMovies(moviesData);

        showStatus(`Mostrando ${moviesData.length} películas.`);

    } catch (err) {

        console.error('Error cargando:', err);

        showStatus(
            'Error al cargar la cartelera. Comprueba conexión.',
            true
        );

        contenedor.innerHTML =
            '<h2>Error al cargar películas</h2>';
    }
}

// Theme toggle: switch header accent color and persist choice
function applySavedTheme() {
    const saved = localStorage.getItem('cp-theme');
    const header = document.querySelector('.site-header');
    if (saved === 'alt') {
        document.body.classList.add('alt');
        if (header) header.style.background = 'linear-gradient(90deg,#06b6d4,#06d6a0)';
    }
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const header = document.querySelector('.site-header');
        const isAlt = document.body.classList.toggle('alt');
        if (isAlt) {
            if (header) header.style.background = 'linear-gradient(90deg,#06b6d4,#06d6a0)';
            localStorage.setItem('cp-theme', 'alt');
        } else {
            if (header) header.style.background = '';
            localStorage.removeItem('cp-theme');
        }
    });
}

applySavedTheme();

cargarPeliculas();