const API_BASE_URL = 'http://localhost:3000/api';

// Generic API call helper
const apiCall = async (endpoint, options = {}) => {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API call failed:', error);
        throw error;
    }
};

// Workers API
export const workersAPI = {
    getAll: () => apiCall('/workers'),
    getById: (id) => apiCall(`/workers/${id}`),
    create: (data) => apiCall('/workers', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiCall(`/workers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => apiCall(`/workers/${id}`, { method: 'DELETE' }),
    getStats: (id, params) => {
        const query = new URLSearchParams(params).toString();
        return apiCall(`/workers/${id}/stats${query ? `?${query}` : ''}`);
    },
};

// Products API
export const productsAPI = {
    getAll: () => apiCall('/products'),
    getById: (id) => apiCall(`/products/${id}`),
    create: (data) => apiCall('/products', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiCall(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => apiCall(`/products/${id}`, { method: 'DELETE' }),
};

// Production API
export const productionAPI = {
    getAll: (params) => {
        const query = new URLSearchParams(params).toString();
        return apiCall(`/production${query ? `?${query}` : ''}`);
    },
    getById: (id) => apiCall(`/production/${id}`),
    create: (data) => apiCall('/production', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiCall(`/production/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => apiCall(`/production/${id}`, { method: 'DELETE' }),
    getDailySummary: (workerId, date) =>
        apiCall(`/production/worker/${workerId}/daily?date=${date}`),
    getMonthlySummary: (workerId, year, month) =>
        apiCall(`/production/worker/${workerId}/monthly?year=${year}&month=${month}`),
};

// Advances API
export const advancesAPI = {
    getAll: (params) => {
        const query = new URLSearchParams(params).toString();
        return apiCall(`/advances${query ? `?${query}` : ''}`);
    },
    getById: (id) => apiCall(`/advances/${id}`),
    create: (data) => apiCall('/advances', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiCall(`/advances/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => apiCall(`/advances/${id}`, { method: 'DELETE' }),
    getWorkerSalary: (workerId, params) => {
        const query = new URLSearchParams(params).toString();
        return apiCall(`/advances/worker/${workerId}/salary${query ? `?${query}` : ''}`);
    },
};

// Sales API
export const salesAPI = {
    getAll: (params) => {
        const query = new URLSearchParams(params).toString();
        return apiCall(`/sales${query ? `?${query}` : ''}`);
    },
    getById: (id) => apiCall(`/sales/${id}`),
    create: (data) => apiCall('/sales', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiCall(`/sales/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => apiCall(`/sales/${id}`, { method: 'DELETE' }),
};
