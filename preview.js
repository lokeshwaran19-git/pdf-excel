const PDFPreview = {
    currentPdf: null,
    currentPage: 1,
    scale: 1.5,
    rotation: 0,
    currentFile: null,

    init: () => {
        document.getElementById('btn-prev-page').addEventListener('click', PDFPreview.prevPage);
        document.getElementById('btn-next-page').addEventListener('click', PDFPreview.nextPage);
        document.getElementById('btn-zoom-in').addEventListener('click', () => PDFPreview.zoom(0.2));
        document.getElementById('btn-zoom-out').addEventListener('click', () => PDFPreview.zoom(-0.2));
        
        const btnRotate = document.getElementById('btn-rotate');
        if(btnRotate) {
            btnRotate.addEventListener('click', () => {
                PDFPreview.rotation = (PDFPreview.rotation + 90) % 360;
                PDFPreview.renderPage(PDFPreview.currentPage);
            });
        }
    },

    load: async (file) => {
        PDFPreview.currentFile = file;
        Utils.showLoader('Loading PDF...');
        
        try {
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            PDFPreview.currentPdf = await loadingTask.promise;
            
            document.getElementById('page-count').textContent = PDFPreview.currentPdf.numPages;
            PDFPreview.currentPage = 1;
            PDFPreview.rotation = 0;
            PDFPreview.scale = 1.5;
            
            await PDFPreview.renderPage(PDFPreview.currentPage);
            Utils.hideLoader();
            Utils.showToast('PDF loaded successfully!');
        } catch (error) {
            console.error('Error loading PDF:', error);
            Utils.hideLoader();
            Utils.showToast('Error loading PDF. It might be corrupted or encrypted.', 'danger');
        }
    },

    renderPage: async (num) => {
        Utils.showLoader('Rendering page...');
        try {
            const page = await PDFPreview.currentPdf.getPage(num);
            
            const canvas = document.getElementById('pdf-canvas');
            const ctx = canvas.getContext('2d');
            
            const viewport = page.getViewport({ scale: PDFPreview.scale, rotation: PDFPreview.rotation });
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            const renderContext = {
                canvasContext: ctx,
                viewport: viewport
            };

            await page.render(renderContext).promise;
            document.getElementById('page-num').textContent = num;
            
            // Extract data after rendering
            if(window.Extractor) {
                window.Extractor.processPage(page, viewport);
            }

            Utils.hideLoader();
        } catch(error) {
            console.error('Error rendering page:', error);
            Utils.hideLoader();
        }
    },

    prevPage: () => {
        if (PDFPreview.currentPage <= 1) return;
        PDFPreview.currentPage--;
        PDFPreview.renderPage(PDFPreview.currentPage);
    },

    nextPage: () => {
        if (PDFPreview.currentPage >= PDFPreview.currentPdf.numPages) return;
        PDFPreview.currentPage++;
        PDFPreview.renderPage(PDFPreview.currentPage);
    },

    zoom: (delta) => {
        let newScale = PDFPreview.scale + delta;
        if(newScale < 0.5) newScale = 0.5;
        if(newScale > 3.0) newScale = 3.0;
        PDFPreview.scale = newScale;
        if(PDFPreview.currentPdf) {
            PDFPreview.renderPage(PDFPreview.currentPage);
        }
    }
};

document.addEventListener('DOMContentLoaded', PDFPreview.init);
window.PDFPreview = PDFPreview;
