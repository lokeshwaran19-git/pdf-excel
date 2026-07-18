const UploadHandler = {
    init: () => {
        const dropZone = document.getElementById('drop-zone');
        const fileInput = document.getElementById('file-input');

        if(!dropZone || !fileInput) return;

        // Prevent default drag behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, UploadHandler.preventDefaults, false);
            document.body.addEventListener(eventName, UploadHandler.preventDefaults, false);
        });

        // Highlight drop zone
        ['dragenter', 'dragover'].forEach(eventName => {
            dropZone.addEventListener(eventName, () => dropZone.classList.add('dragover'), false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, () => dropZone.classList.remove('dragover'), false);
        });

        // Handle drop
        dropZone.addEventListener('drop', (e) => {
            const files = e.dataTransfer.files;
            UploadHandler.handleFiles(files);
        }, false);

        // Handle input change
        fileInput.addEventListener('change', (e) => {
            UploadHandler.handleFiles(e.target.files);
        });
    },

    preventDefaults: (e) => {
        e.preventDefault();
        e.stopPropagation();
    },

    handleFiles: (files) => {
        if(files.length === 0) return;
        
        // For now, we handle the first file
        const file = files[0];
        
        if(file.type !== 'application/pdf') {
            Utils.showToast('Please upload a valid PDF file.', 'danger');
            return;
        }

        if(file.size > 100 * 1024 * 1024) {
            Utils.showToast('File size exceeds 100MB limit.', 'danger');
            return;
        }

        // Switch to converter view
        document.getElementById('current-filename').textContent = file.name;
        document.querySelector('.nav-link[data-nav="converter"]').click();

        // Load PDF
        if(window.PDFPreview) {
            window.PDFPreview.load(file);
        }
        
        // Update stats
        if(window.HistoryManager) {
            window.HistoryManager.incrementStat('stat-files');
        }
    }
};

document.addEventListener('DOMContentLoaded', UploadHandler.init);
