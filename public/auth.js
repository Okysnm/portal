/**
 * Verificar autenticación del usuario
 */
function checkAuth() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    const userInfo = document.getElementById('user-info');
    const guestLinks = document.getElementById('guest-links');
    const username = document.getElementById('username');
    const adminLink = document.getElementById('admin-link');

    if (token && user) {
        const userData = JSON.parse(user);
        
        if (userInfo) userInfo.style.display = 'inline-block';
        if (guestLinks) guestLinks.style.display = 'none';
        if (username) username.textContent = `Bienvenido, ${userData.name}`;

        // Mostrar link de admin solo si es admin
        if (adminLink && userData.role === 'admin') {
            adminLink.style.display = 'block';
        }
    } else {
        if (userInfo) userInfo.style.display = 'none';
        if (guestLinks) guestLinks.style.display = 'inline-block';
        if (adminLink) adminLink.style.display = 'none';
    }
}

/**
 * Verificar que el usuario sea admin
 */
function checkAdminAuth() {
    const user = localStorage.getItem('user');
    
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    const userData = JSON.parse(user);
    
    if (userData.role !== 'admin') {
        alert('Acceso denegado. Solo administradores pueden acceder.');
        window.location.href = 'index.html';
        return;
    }

    // Actualizar nombre de usuario en header
    const username = document.getElementById('username');
    if (username) {
        username.textContent = `Admin: ${userData.name}`;
    }

    checkAuth();
}

/**
 * Cerrar sesión
 */
function logout() {
    event.preventDefault();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

/**
 * Refrescar token
 */
async function refreshToken() {
    try {
        const token = localStorage.getItem('token');
        const data = await apiCall('POST', '/index.php?action=auth&method=refresh', {}, token);
        
        if (data.success) {
            localStorage.setItem('token', data.token);
            return true;
        } else {
            logout();
            return false;
        }
    } catch (error) {
        console.error('Error refrescando token:', error);
        logout();
        return false;
    }
}
