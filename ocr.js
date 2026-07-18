const OCRManager = {
    scanCurrentPage: async () => {
        if(typeof Tesseract === 'undefined') {
            console.error('Tesseract not loaded');
            return;
        }

        Utils.showLoader('Initializing OCR Engine...');
        
        const canvas = document.getElementById('pdf-canvas');
        if(!canvas) return;

        try {
            const result = await Tesseract.recognize(
                canvas,
                'eng',
                {
                    logger: m => {
                        if(m.status === 'recognizing text') {
                            const p = Math.round(m.progress * 100);
                            Utils.updateLoaderProgress(p);
                            document.getElementById('loader-text').textContent = `Running OCR... ${p}%`;
                        }
                    }
                }
            );

            Utils.hideLoader();
            
            // Result text
            const text = result.data.text;
            
            // Simple split by newline for rows, and tabs/multiple spaces for cols
            const rows = text.split('\n').filter(r => r.trim().length > 0);
            const extractedData = rows.map(r => r.split(/\s{2,}/).map(c => c.trim())); // Split by 2+ spaces
            
            let maxCols = 0;
            extractedData.forEach(row => {
                if(row.length > maxCols) maxCols = row.length;
            });

            const headers = [];
            for(let i=1; i<=maxCols; i++) {
                headers.push(`OCR Col ${i}`);
            }

            if(window.Extractor) {
                window.Extractor.currentData = extractedData;
                window.Extractor.headers = headers;
                
                document.getElementById('table-scanning-status').innerHTML = '<span class="text-success"><i class="fa-solid fa-check-circle"></i> OCR Completed</span>';
                
                if(window.ExcelManager) {
                    window.ExcelManager.renderPreview(headers, extractedData);
                }
            }
            
            Utils.showToast('OCR processing complete.', 'success');

        } catch(err) {
            console.error('OCR Error:', err);
            Utils.hideLoader();
            Utils.showToast('OCR failed.', 'danger');
        }
    }
};

window.OCRManager = OCRManager;
