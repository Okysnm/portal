/**
 * Cambiar entre tabs del admin
 */
function switchTab(tabName) {
    event.preventDefault();
    
    // Ocultar todos los tabs
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.classList.remove('active');
    });

    // Mostrar el tab seleccionado
    const selectedTab = document.getElementById(`tab-${tabName}`);
    if (selectedTab) {
        selectedTab.classList.add('active');

        // Cargar datos según el tab
        if (tabName === 'noticias') {
            loadNewsList();
        } else if (tabName === 'comentarios') {
            loadCommentsModeration();
        } else if (tabName === 'usuarios') {
            loadUsersList();
        } else if (tabName === 'publicidad') {
            loadAdsList();
        }
    }
}

/**
 * Cargar dashboard con estadísticas
 */
async function loadDashboard() {
    try {
        const token = localStorage.getItem('token');
        const data = await apiCall('GET', '/index.php?action=admin&method=stats', null, token);

        if (data.success) {
            document.getElementById('stat-news').textContent = data.stats.total_news || 0;
            document.getElementById('stat-comments').textContent = data.stats.total_comments || 0;
            document.getElementById('stat-users').textContent = data.stats.total_users || 0;
            document.getElementById('stat-pending').textContent = data.stats.pending_comments || 0;
        }
    } catch (error) {
        console.error('Error cargando dashboard:', error);
    }
}

/**
 * Mostrar formulario de nuevas noticias
 */
function showNewsForm() {
    document.getElementById('news-form-container').style.display = 'block';
}

function hideNewsForm() {
    document.getElementById('news-form-container').style.display = 'none';
    document.getElementById('news-form').reset();
}

/**
 * Crear/Editar noticia
 */
async function submitNews(event) {
    event.preventDefault();
    
    const token = localStorage.getItem('token');
    const newsData = {
        title: document.getElementById('news-title').value,
        content: document.getElementById('news-content').value,
        category_id: document.getElementById('news-category').value,
        image: document.getElementById('news-image').value || null
    };

    try {
        const data = await apiCall('POST', '/index.php?action=news&method=create', newsData, token);
        
        if (data.success) {
            showNotification('Noticia publicada exitosamente', 'success');
            hideNewsForm();
            loadNewsList();
        } else {
            showNotification(data.message || 'Error al publicar', 'error');
        }
    } catch (error) {
        showNotification('Error: ' + error.message, 'error');
    }
}

/**
 * Cargar lista de noticias en admin
 */
async function loadNewsList() {
    try {
        const token = localStorage.getItem('token');
        const data = await apiCall('GET', '/index.php?action=admin&method=news', null, token);

        if (data.success && data.news) {
            const container = document.getElementById('news-list');
            container.innerHTML = data.news.map(news => `
                <div class="admin-item">
                    <div class="admin-item-header">
                        <h4>${sanitizeHtml(news.title)}</h4>
                        <span class="badge">${news.status}</span>
                    </div>
                    <p>${sanitizeHtml(truncateText(news.content, 150))}</p>
                    <div class="admin-item-actions">
                        <button class="btn-small" onclick="editNews(${news.id})">Editar</button>
                        <button class="btn-small btn-danger" onclick="deleteNews(${news.id})">Eliminar</button>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error cargando noticias admin:', error);
    }
}

/**
 * Eliminar noticia
 */
async function deleteNews(newsId) {
    if (!confirm('¿Estás seguro de que quieres eliminar esta noticia?')) return;

    try {
        const token = localStorage.getItem('token');
        const data = await apiCall('DELETE', `/index.php?action=news&method=delete&id=${newsId}`, null, token);
        
        if (data.success) {
            showNotification('Noticia eliminada', 'success');
            loadNewsList();
        } else {
            showNotification('Error al eliminar', 'error');
        }
    } catch (error) {
        showNotification('Error: ' + error.message, 'error');
    }
}

/**
 * Cargar moderación de comentarios
 */
async function loadCommentsModeration() {
    try {
        const token = localStorage.getItem('token');
        const data = await apiCall('GET', '/index.php?action=admin&method=comments', null, token);

        if (data.success && data.comments) {
            const container = document.getElementById('comments-moderation');
            
            if (data.comments.length === 0) {
                container.innerHTML = '<p class="empty-state">No hay comentarios pendientes</p>';
                return;
            }

            container.innerHTML = data.comments.map(comment => `
                <div class="admin-item">
                    <div class="admin-item-header">
                        <h4>${sanitizeHtml(comment.user_name)}</h4>
                        <span class="badge ${comment.status}">${comment.status}</span>
                    </div>
                    <p>${sanitizeHtml(comment.content)}</p>
                    <small>En: ${sanitizeHtml(comment.news_title)}</small>
                    <div class="admin-item-actions">
                        <button class="btn-small" onclick="approveComment(${comment.id})">Aprobar</button>
                        <button class="btn-small btn-danger" onclick="rejectComment(${comment.id})">Rechazar</button>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error cargando comentarios:', error);
    }
}

/**
 * Aprobar comentario
 */
async function approveComment(commentId) {
    try {
        const token = localStorage.getItem('token');
        const data = await apiCall('POST', `/index.php?action=comment&method=approve&id=${commentId}`, {}, token);
        
        if (data.success) {
            showNotification('Comentario aprobado', 'success');
            loadCommentsModeration();
        }
    } catch (error) {
        showNotification('Error: ' + error.message, 'error');
    }
}

/**
 * Rechazar comentario
 */
async function rejectComment(commentId) {
    if (!confirm('¿Estás seguro de que quieres rechazar este comentario?')) return;

    try {
        const token = localStorage.getItem('token');
        const data = await apiCall('DELETE', `/index.php?action=comment&method=delete&id=${commentId}`, null, token);
        
        if (data.success) {
            showNotification('Comentario rechazado', 'success');
            loadCommentsModeration();
        }
    } catch (error) {
        showNotification('Error: ' + error.message, 'error');
    }
}

/**
 * Cargar lista de usuarios
 */
async function loadUsersList() {
    try {
        const token = localStorage.getItem('token');
        const data = await apiCall('GET', '/index.php?action=admin&method=users', null, token);

        if (data.success && data.users) {
            const container = document.getElementById('users-list');
            
            container.innerHTML = data.users.map(user => `
                <div class="admin-item">
                    <div class="admin-item-header">
                        <h4>${sanitizeHtml(user.name)}</h4>
                        <span class="badge">${user.role}</span>
                    </div>
                    <p>${sanitizeHtml(user.email)}</p>
                    <small>Registrado: ${formatDate(user.created_at)}</small>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error cargando usuarios:', error);
    }
}

/**
 * Mostrar formulario de publicidad
 */
function showAdForm() {
    document.getElementById('ad-form-container').style.display = 'block';
}

function hideAdForm() {
    document.getElementById('ad-form-container').style.display = 'none';
    document.getElementById('ad-form').reset();
}

/**
 * Crear anuncio
 */
async function submitAd(event) {
    event.preventDefault();
    
    const token = localStorage.getItem('token');
    const adData = {
        title: document.getElementById('ad-title').value,
        description: document.getElementById('ad-desc').value,
        image: document.getElementById('ad-image').value,
        url: document.getElementById('ad-link').value
    };

    try {
        const data = await apiCall('POST', '/index.php?action=ad&method=create', adData, token);
        
        if (data.success) {
            showNotification('Anuncio creado exitosamente', 'success');
            hideAdForm();
            loadAdsList();
        } else {
            showNotification(data.message || 'Error al crear anuncio', 'error');
        }
    } catch (error) {
        showNotification('Error: ' + error.message, 'error');
    }
}

/**
 * Cargar lista de anuncios
 */
async function loadAdsList() {
    try {
        const token = localStorage.getItem('token');
        const data = await apiCall('GET', '/index.php?action=admin&method=ads', null, token);

        if (data.success && data.ads) {
            const container = document.getElementById('ads-list');
            
            if (data.ads.length === 0) {
                container.innerHTML = '<p class="empty-state">Sin anuncios</p>';
                return;
            }

            container.innerHTML = data.ads.map(ad => `
                <div class="admin-item">
                    <div class="admin-item-header">
                        <h4>${sanitizeHtml(ad.title)}</h4>
                        ${ad.image ? `<img src="${sanitizeHtml(ad.image)}" alt="${sanitizeHtml(ad.title)}" style="max-width: 100px; max-height: 100px;">` : ''}
                    </div>
                    <p>${sanitizeHtml(ad.description)}</p>
                    <small><a href="${sanitizeHtml(ad.url)}" target="_blank">${sanitizeHtml(ad.url)}</a></small>
                    <div class="admin-item-actions">
                        <button class="btn-small btn-danger" onclick="deleteAd(${ad.id})">Eliminar</button>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error cargando anuncios:', error);
    }
}

/**
 * Eliminar anuncio
 */
async function deleteAd(adId) {
    if (!confirm('¿Estás seguro de que quieres eliminar este anuncio?')) return;

    try {
        const token = localStorage.getItem('token');
        const data = await apiCall('DELETE', `/index.php?action=ad&method=delete&id=${adId}`, null, token);
        
        if (data.success) {
            showNotification('Anuncio eliminado', 'success');
            loadAdsList();
        } else {
            showNotification('Error al eliminar', 'error');
        }
    } catch (error) {
        showNotification('Error: ' + error.message, 'error');
    }
}
