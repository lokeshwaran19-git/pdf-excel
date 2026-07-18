const HistoryManager = {
    stats: {
        files: 0,
        tables: 0,
        excel: 0,
        rows: 0
    },

    init: () => {
        HistoryManager.loadStats();
        HistoryManager.loadHistoryTable();
    },

    loadStats: () => {
        const saved = localStorage.getItem('pdf2excel_stats');
        if(saved) {
            HistoryManager.stats = JSON.parse(saved);
        }
        document.getElementById('stat-files').textContent = HistoryManager.stats.files;
        document.getElementById('stat-tables').textContent = HistoryManager.stats.tables;
        document.getElementById('stat-excel').textContent = HistoryManager.stats.excel;
        document.getElementById('stat-rows').textContent = HistoryManager.stats.rows;
    },

    saveStats: () => {
        localStorage.setItem('pdf2excel_stats', JSON.stringify(HistoryManager.stats));
    },

    incrementStat: (statId) => {
        if(statId === 'stat-files') HistoryManager.stats.files++;
        if(statId === 'stat-tables') HistoryManager.stats.tables++;
        if(statId === 'stat-excel') HistoryManager.stats.excel++;
        
        HistoryManager.saveStats();
        
        const el = document.getElementById(statId);
        if(el) {
            el.textContent = HistoryManager.stats[statId.replace('stat-', '')];
            // Animate
            if(window.gsap) {
                gsap.fromTo(el, {scale: 1.5, color: '#10B981'}, {scale: 1, color: '', duration: 0.5});
            }
        }
    },

    addRows: (count) => {
        HistoryManager.stats.rows += count;
        HistoryManager.saveStats();
        const el = document.getElementById('stat-rows');
        if(el) {
            el.textContent = HistoryManager.stats.rows;
        }
    },

    saveHistory: (filename, rows, format) => {
        let history = JSON.parse(localStorage.getItem('pdf2excel_history') || '[]');
        
        history.unshift({
            id: Utils.generateId(),
            filename: filename,
            date: new Date().toISOString(),
            rows: rows,
            format: format
        });

        // Keep last 50
        if(history.length > 50) history.pop();
        
        localStorage.setItem('pdf2excel_history', JSON.stringify(history));
        HistoryManager.loadHistoryTable();
    },

    loadHistoryTable: () => {
        const tbody = document.getElementById('history-tbody');
        if(!tbody) return;

        let history = JSON.parse(localStorage.getItem('pdf2excel_history') || '[]');
        
        if(history.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No history found.</td></tr>';
            return;
        }

        tbody.innerHTML = '';
        history.forEach(item => {
            const date = new Date(item.date).toLocaleDateString() + ' ' + new Date(item.date).toLocaleTimeString();
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><i class="fa-regular fa-file-pdf text-danger me-2"></i> ${item.filename}</td>
                <td>${date}</td>
                <td><span class="badge bg-secondary">${item.rows}</span></td>
                <td><span class="badge bg-success">${item.format}</span></td>
                <td>
                    <button class="btn btn-sm btn-outline-danger btn-del-history" data-id="${item.id}">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Delete buttons
        document.querySelectorAll('.btn-del-history').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                HistoryManager.deleteHistory(id);
            });
        });
    },

    deleteHistory: (id) => {
        let history = JSON.parse(localStorage.getItem('pdf2excel_history') || '[]');
        history = history.filter(h => h.id !== id);
        localStorage.setItem('pdf2excel_history', JSON.stringify(history));
        HistoryManager.loadHistoryTable();
    },

    clearAll: () => {
        localStorage.removeItem('pdf2excel_history');
        localStorage.removeItem('pdf2excel_stats');
        HistoryManager.stats = { files: 0, tables: 0, excel: 0, rows: 0 };
        HistoryManager.saveStats();
        HistoryManager.loadStats();
        HistoryManager.loadHistoryTable();
        Utils.showToast('History cleared', 'success');
    }
};

document.addEventListener('DOMContentLoaded', HistoryManager.init);
window.HistoryManager = HistoryManager;
