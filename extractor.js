const Extractor = {
    currentData: [], // 2D array [row][col]
    headers: [],

    processPage: async (page, viewport) => {
        const textContent = await page.getTextContent();
        const items = textContent.items;

        const ocrBadge = document.getElementById('ocr-badge');
        
        if(items.length < 10) { // Very few items, might be scanned
            ocrBadge.textContent = 'Scanned PDF';
            ocrBadge.className = 'badge bg-warning text-dark';
            
            const useOCR = document.getElementById('setting-ocr').checked;
            if(useOCR && window.OCRManager) {
                await window.OCRManager.scanCurrentPage();
            } else {
                document.getElementById('table-scanning-status').innerHTML = 'Scanned PDF detected. Enable OCR in Settings to extract data.';
            }
            return;
        }

        ocrBadge.textContent = 'Text PDF';
        ocrBadge.className = 'badge bg-info text-dark';

        document.getElementById('table-scanning-status').innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing structures...';

        // Heuristic Table Extraction
        // Group items by Y coordinate (with a tolerance to handle slight misalignments)
        const rowTolerance = 5; 
        const rowsMap = new Map();

        items.forEach(item => {
            const transform = item.transform;
            const x = transform[4];
            const y = Math.round(transform[5]); // Y coordinate
            
            // Find existing row within tolerance
            let foundY = null;
            for (let existingY of rowsMap.keys()) {
                if (Math.abs(existingY - y) <= rowTolerance) {
                    foundY = existingY;
                    break;
                }
            }

            if (foundY === null) {
                rowsMap.set(y, [{ text: item.str, x: x }]);
            } else {
                rowsMap.get(foundY).push({ text: item.str, x: x });
            }
        });

        // Sort rows top to bottom (PDF Y coordinate is from bottom, so sort descending)
        const sortedY = Array.from(rowsMap.keys()).sort((a, b) => b - a);
        
        const extractedData = [];
        sortedY.forEach(y => {
            // Sort items in row left to right
            const rowItems = rowsMap.get(y).sort((a, b) => a.x - b.x);
            // Ignore empty rows or single isolated characters if needed
            let rowTextArr = rowItems.map(item => item.text.trim()).filter(t => t.length > 0);
            if(rowTextArr.length > 0) {
                extractedData.push(rowTextArr);
            }
        });

        // Try to normalize columns (pad rows with fewer columns)
        let maxCols = 0;
        extractedData.forEach(row => {
            if(row.length > maxCols) maxCols = row.length;
        });

        // Generate generic headers
        const headers = [];
        for(let i=1; i<=maxCols; i++) {
            headers.push(`Column ${i}`);
        }

        Extractor.currentData = extractedData;
        Extractor.headers = headers;

        // Update UI
        document.getElementById('table-scanning-status').innerHTML = '<span class="text-success"><i class="fa-solid fa-check-circle"></i> Tables Extracted</span>';
        
        // Update column selection badges
        const colList = document.getElementById('column-selection-list');
        colList.innerHTML = '';
        headers.forEach((h, index) => {
            const badge = document.createElement('span');
            badge.className = 'badge bg-primary cursor-pointer border';
            badge.innerHTML = `<input type="checkbox" class="me-1 col-selector" checked data-index="${index}"> ${h}`;
            colList.appendChild(badge);
        });

        // Send to Excel preview
        if(window.ExcelManager) {
            window.ExcelManager.renderPreview(headers, extractedData);
        }
    }
};

window.Extractor = Extractor;
