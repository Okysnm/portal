const ITEMS_PER_PAGE = 10;
let currentPage = 1;
let currentCategory = '';
let searchQuery = '';

/**
 * Cargar categorías para filtros
 */
async function loadCategories() {
    try {
        const data = await apiCall('GET', '/index.php?action=category&method=list');
        
        if (data.success && data.categories) {
            const categorySelect = document.getElementById('category-filter');
            if (categorySelect) {
                data.categories.forEach(cat => {
                    const option = document.createElement('option');
                    option.value = cat.id;
                    option.textContent = cat.name;
                    categorySelect.appendChild(option);
                });
            }

            // Para admin
            const newsCategorySelect = document.getElementById('news-category');
            if (newsCategorySelect) {
                newsCategorySelect.innerHTML = '';
                data.categories.forEach(cat => {
                    const option = document.createElement('option');
                    option.value = cat.id;
                    option.textContent = cat.name;
                    newsCategorySelect.appendChild(option);
                });
            }
        }
    } catch (error) {
        console.error('Error cargando categorías:', error);
    }
}

/**
 * Cargar noticias con paginación
 */
async function loadNews(page = 1) {
    try {
        currentPage = page;
        let endpoint = `/index.php?action=news&method=list&page=${page}&limit=${ITEMS_PER_PAGE}`;
        
        if (currentCategory) {
            endpoint += `&category=${currentCategory}`;
        }
        
        if (searchQuery) {
            endpoint += `&search=${encodeURIComponent(searchQuery)}`;
        }

        const data = await apiCall('GET', endpoint);

        if (data.success && data.news) {
            renderNews(data.news);
            renderPagination(data.total_pages, page);
        }
    } catch (error) {
        console.error('Error cargando noticias:', error);
        document.getElementById('news-container').innerHTML = 
            '<div class="error">Error al cargar noticias</div>';
    }
}

/**
 * Renderizar lista de noticias
 */
function renderNews(news) {
    const container = document.getElementById('news-container');
    
    if (!news || news.length === 0) {
        container.innerHTML = '<div class="empty-state">No hay noticias disponibles</div>';
        return;
    }

    container.innerHTML = news.map(item => `
        <div class="news-card">
            ${item.image ? `<img src="${sanitizeHtml(item.image)}" alt="${sanitizeHtml(item.title)}" class="news-image">` : ''}
            <div class="news-body">
                <h3 class="news-title">
                    <a href="noticia.html?id=${item.id}">${sanitizeHtml(item.title)}</a>
                </h3>
                <p class="news-category">${sanitizeHtml(item.category_name || 'Sin categoría')}</p>
                <p class="news-excerpt">${sanitizeHtml(truncateText(item.content, 200))}</p>
                <div class="news-footer">
                    <small>${sanitizeHtml(item.author_name)}</small>
                    <small>${formatDate(item.created_at)}</small>
                </div>
            </div>
        </div>
    `).join('');
}

/**
 * Renderizar paginación
 */
function renderPagination(totalPages, currentPage) {
    const container = document.getElementById('pagination');
    if (!container || totalPages <= 1) return;

    let html = '<div class="pagination-controls">';
    
    if (currentPage > 1) {
        html += `<button onclick="loadNews(${currentPage - 1})">← Anterior</button>`;
    }

    for (let i = 1; i <= totalPages; i++) {
        if (i === currentPage) {
            html += `<span class="page-current">${i}</span>`;
        } else {
            html += `<button onclick="loadNews(${i})">${i}</button>`;
        }
    }

    if (currentPage < totalPages) {
        html += `<button onclick="loadNews(${currentPage + 1})">Siguiente →</button>`;
    }

    html += '</div>';
    container.innerHTML = html;
}

/**
 * Filtrar por categoría
 */
function filterByCategory() {
    const categorySelect = document.getElementById('category-filter');
    currentCategory = categorySelect.value;
    loadNews(1);
}

/**
 * Buscar noticias
 */
function searchNews() {
    const searchInput = document.getElementById('search-input');
    searchQuery = searchInput.value;
    loadNews(1);
}

/**
 * Cargar detalle de una noticia
 */
async function loadNewsDetail(newsId) {
    try {
        const data = await apiCall('GET', `/index.php?action=news&method=detail&id=${newsId}`);

        if (data.success && data.news) {
            const news = data.news;
            const container = document.getElementById('news-detail');
            
            container.innerHTML = `
                <div class="article-header">
                    ${news.image ? `<img src="${sanitizeHtml(news.image)}" alt="${sanitizeHtml(news.title)}" class="article-image">` : ''}
                    <h1>${sanitizeHtml(news.title)}</h1>
                    <div class="article-meta">
                        <span class="author">${sanitizeHtml(news.author_name)}</span>
                        <span class="date">${formatDate(news.created_at)}</span>
                        <span class="category">${sanitizeHtml(news.category_name)}</span>
                    </div>
                </div>
                <div class="article-content">
                    ${news.content.split('\n').map(p => `<p>${sanitizeHtml(p)}</p>`).join('')}
                </div>
            `;

            // Update page title
            document.title = news.title + ' - NewsPro';

            // Cargar publicidad
            loadAdBanner();
        } else {
            document.getElementById('news-detail').innerHTML = 
                '<div class="error">Noticia no encontrada</div>';
        }
    } catch (error) {
        console.error('Error cargando detalle:', error);
        document.getElementById('news-detail').innerHTML = 
            '<div class="error">Error al cargar la noticia</div>';
    }
}

/**
 * Cargar comentarios
 */
async function loadComments(newsId) {
    try {
        const data = await apiCall('GET', `/index.php?action=comment&method=list&news_id=${newsId}`);

        if (data.success && data.comments) {
            renderComments(data.comments);
        }
    } catch (error) {
        console.error('Error cargando comentarios:', error);
    }
}

/**
 * Renderizar comentarios
 */
function renderComments(comments) {
    const container = document.getElementById('comments-list');
    
    if (!comments || comments.length === 0) {
        container.innerHTML = '<p class="empty-state">Sin comentarios aún</p>';
        return;
    }

    container.innerHTML = comments.map(comment => `
        <div class="comment-item">
            <div class="comment-header">
                <strong>${sanitizeHtml(comment.user_name)}</strong>
                <small>${formatDate(comment.created_at)}</small>
            </div>
            <p class="comment-content">${sanitizeHtml(comment.content)}</p>
        </div>
    `).join('');
}

/**
 * Cargar publicidad
 */
async function loadAdBanner() {
    try {
        const data = await apiCall('GET', '/index.php?action=ad&method=random');

        if (data.success && data.ad) {
            const ad = data.ad;
            const container = document.getElementById('ad-banner');
            
            if (container) {
                container.innerHTML = `
                    <a href="${sanitizeHtml(ad.url)}" target="_blank" class="ad-link">
                        <img src="${sanitizeHtml(ad.image)}" alt="${sanitizeHtml(ad.title)}">
                        <div class="ad-content">
                            <h4>${sanitizeHtml(ad.title)}</h4>
                            <p>${sanitizeHtml(ad.description)}</p>
                        </div>
                    </a>
                `;
            }
        }
    } catch (error) {
        console.error('Error cargando publicidad:', error);
    }
}
