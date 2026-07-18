const SettingsManager = {
    settings: {
        ocr: true,
        mergeTables: true,
        preserveFormat: false,
        removeEmpty: true,
        reducedMotion: false
    },

    init: () => {
        SettingsManager.loadSettings();
        SettingsManager.bindEvents();
    },

    loadSettings: () => {
        const saved = localStorage.getItem('pdf2excel_settings');
        if(saved) {
            SettingsManager.settings = { ...SettingsManager.settings, ...JSON.parse(saved) };
        }

        // Apply to UI
        const setUI = (id, val) => {
            const el = document.getElementById(id);
            if(el) el.checked = val;
        };

        setUI('setting-ocr', SettingsManager.settings.ocr);
        setUI('setting-merge-tables', SettingsManager.settings.mergeTables);
        setUI('setting-preserve-format', SettingsManager.settings.preserveFormat);
        setUI('setting-remove-empty', SettingsManager.settings.removeEmpty);
        setUI('pref-reduced-motion', SettingsManager.settings.reducedMotion);

        if(SettingsManager.settings.reducedMotion) {
            document.body.classList.add('reduced-motion');
        }
    },

    saveSettings: () => {
        localStorage.setItem('pdf2excel_settings', JSON.stringify(SettingsManager.settings));
    },

    bindEvents: () => {
        const bindToggle = (id, key) => {
            const el = document.getElementById(id);
            if(el) {
                el.addEventListener('change', (e) => {
                    SettingsManager.settings[key] = e.target.checked;
                    SettingsManager.saveSettings();
                    
                    if(key === 'reducedMotion') {
                        document.body.classList.toggle('reduced-motion', e.target.checked);
                    }
                });
            }
        };

        bindToggle('setting-ocr', 'ocr');
        bindToggle('setting-merge-tables', 'mergeTables');
        bindToggle('setting-preserve-format', 'preserveFormat');
        bindToggle('setting-remove-empty', 'removeEmpty');
        bindToggle('pref-reduced-motion', 'reducedMotion');

        // Clear history button
        const btnClear = document.getElementById('btn-clear-history');
        if(btnClear) {
            btnClear.addEventListener('click', () => {
                if(confirm('Are you sure you want to clear all history and statistics?')) {
                    if(window.HistoryManager) {
                        window.HistoryManager.clearAll();
                    }
                }
            });
        }
    }
};

document.addEventListener('DOMContentLoaded', SettingsManager.init);
