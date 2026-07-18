const ExcelManager = {
    init: () => {
        document.getElementById('btn-dl-excel').addEventListener('click', () => ExcelManager.download('xlsx'));
        document.getElementById('btn-dl-csv').addEventListener('click', () => ExcelManager.download('csv'));
    },

    renderPreview: (headers, data) => {
        const thead = document.getElementById('preview-thead');
        const tbody = document.getElementById('preview-tbody');
        
        thead.innerHTML = '';
        tbody.innerHTML = '';

        // Render headers
        headers.forEach(h => {
            const th = document.createElement('th');
            th.textContent = h;
            thead.appendChild(th);
        });

        // Render rows
        data.forEach(row => {
            const tr = document.createElement('tr');
            for(let i=0; i<headers.length; i++) {
                const td = document.createElement('td');
                // Allow simple inline editing for premium feel
                td.contentEditable = true;
                td.className = 'cursor-text';
                td.textContent = row[i] || '';
                tr.appendChild(td);
            }
            tbody.appendChild(tr);
        });

        // Update stats
        if(window.HistoryManager) {
            window.HistoryManager.incrementStat('stat-tables');
            window.HistoryManager.addRows(data.length);
        }
    },

    getPreviewData: () => {
        // Fetch current table DOM to get edited data
        const tbody = document.getElementById('preview-tbody');
        const data = [];
        const rows = tbody.querySelectorAll('tr');
        rows.forEach(tr => {
            const rowData = [];
            const cells = tr.querySelectorAll('td');
            cells.forEach(td => rowData.push(td.textContent));
            data.push(rowData);
        });
        return data;
    },

    getHeaders: () => {
        const thead = document.getElementById('preview-thead');
        const ths = thead.querySelectorAll('th');
        return Array.from(ths).map(th => th.textContent);
    },

    download: (format = 'xlsx') => {
        const data = ExcelManager.getPreviewData();
        const headers = ExcelManager.getHeaders();
        
        if(data.length === 0) {
            Utils.showToast('No data to export', 'warning');
            return;
        }

        // Apply column selection filter if checkboxes exist
        const checkboxes = document.querySelectorAll('.col-selector');
        let selectedCols = [];
        if(checkboxes.length > 0) {
            checkboxes.forEach((cb, index) => {
                if(cb.checked) selectedCols.push(index);
            });
        } else {
            // All cols
            selectedCols = headers.map((_, i) => i);
        }

        if(selectedCols.length === 0) {
            Utils.showToast('Please select at least one column to export', 'warning');
            return;
        }

        const filteredHeaders = selectedCols.map(i => headers[i]);
        const filteredData = data.map(row => selectedCols.map(i => row[i] || ''));

        // Prepend headers
        const exportData = [filteredHeaders, ...filteredData];

        // Create workbook
        const ws = XLSX.utils.aoa_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Extracted Data");

        const originalName = document.getElementById('current-filename').textContent;
        const baseName = originalName.replace('.pdf', '');
        const filename = `${baseName}_export.${format}`;

        // Save
        XLSX.writeFile(wb, filename);
        Utils.showToast(`${format.toUpperCase()} exported successfully!`, 'success');
        
        if(window.HistoryManager) {
            window.HistoryManager.incrementStat('stat-excel');
            window.HistoryManager.saveHistory(originalName, filteredData.length, format.toUpperCase());
        }
    }
};

document.addEventListener('DOMContentLoaded', ExcelManager.init);
window.ExcelManager = ExcelManager;
