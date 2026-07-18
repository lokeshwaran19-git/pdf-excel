const Utils = {
    showLoader: (text = 'Processing...') => {
        const overlay = document.getElementById('loader-overlay');
        const loaderText = document.getElementById('loader-text');
        const progress = document.getElementById('loader-progress');
        
        loaderText.textContent = text;
        progress.style.width = '0%';
        overlay.classList.remove('d-none');
    },

    updateLoaderProgress: (percent) => {
        const progress = document.getElementById('loader-progress');
        progress.style.width = `${percent}%`;
    },

    hideLoader: () => {
        const overlay = document.getElementById('loader-overlay');
        overlay.classList.add('d-none');
    },

    showToast: (message, type = 'success') => {
        // Create a simple toast notification since Bootstrap toasts require more boilerplate
        const toast = document.createElement('div');
        toast.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 end-0 m-3 shadow-lg`;
        toast.style.zIndex = 10000;
        toast.innerHTML = `
            <strong>${type === 'success' ? 'Success!' : 'Notice'}</strong> ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        `;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },
    
    formatBytes: (bytes, decimals = 2) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    },

    // Simple UID generator for DOM elements
    generateId: () => {
        return Math.random().toString(36).substring(2, 9);
    }
};

window.Utils = Utils;
