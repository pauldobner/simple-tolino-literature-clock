(function() {
    // --- State ---
    var quotes = {
        en: {},
        de: {}
    };
    
    var loaded = {
        en: false,
        de: false
    };

    var settings = {
        language: 'both', // 'en', 'de', 'both'
        showClock: false
    };

    var currentMinuteStr = "";
    var timerInterval = null;

    // --- DOM Elements ---
    var elQuoteText = document.getElementById('quote-text');
    var elBookTitle = document.getElementById('book-title');
    var elAuthorName = document.getElementById('author-name');
    var elAuthorSeparator = document.getElementById('author-separator');
    var elSmallClock = document.getElementById('small-clock');
    var elSettingsBtn = document.getElementById('settings-btn');
    var elSettingsOverlay = document.getElementById('settings-overlay');
    var elCloseSettings = document.getElementById('close-settings');
    var elLangSelect = document.getElementById('lang-select');
    var elShowClockChk = document.getElementById('show-clock-chk');
    var elErrorMessage = document.getElementById('error-message');

    // --- Initialization ---
    function init() {
        loadSettings();
        
        // Load CSVs
        loadCSV('quotes/quotes.en-US.csv', 'en');
        loadCSV('quotes/quotes.de-DE.csv', 'de');

        // Setup UI listeners
        elSettingsBtn.addEventListener('click', openSettings);
        elCloseSettings.addEventListener('click', saveAndCloseSettings);
        
        // Start Clock
        tick();
        timerInterval = setInterval(tick, 1000);
    }

    function loadSettings() {
        try {
            var stored = localStorage.getItem('tolino_clock_settings');
            if (stored) {
                var parsed = JSON.parse(stored);
                // Merge/Validate
                if (parsed.language) settings.language = parsed.language;
                if (typeof parsed.showClock === 'boolean') settings.showClock = parsed.showClock;
            }
        } catch (e) {
            console.error("Error loading settings", e);
        }
        applySettingsUI();
    }

    function applySettingsUI() {
        elLangSelect.value = settings.language;
        elShowClockChk.checked = settings.showClock;
        
        if (settings.showClock) {
            elSmallClock.classList.remove('hidden');
        } else {
            elSmallClock.classList.add('hidden');
        }
    }

    // --- Data Loading ---
    function loadCSV(url, lang) {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', url, true);
        xhr.onreadystatechange = function() {
            if (xhr.readyState === 4) {
                if (xhr.status === 200 || xhr.status === 0) { // 0 for file:// protocol success
                    parseCSV(xhr.responseText, lang);
                    loaded[lang] = true;
                    checkLoaded();
                } else {
                    showError("Failed to load " + url + " (Status: " + xhr.status + ")");
                }
            }
        };
        xhr.onerror = function() {
            showError("Network error loading " + url);
        };
        xhr.send();
    }

    function parseCSV(text, lang) {
        var lines = text.split('\n');
        // Expected header: Time|Id|Quote time|Quote|Title|Author|SFW
        // Index:            0    1    2          3     4      5      6
        
        for (var i = 1; i < lines.length; i++) {
            var line = lines[i].trim();
            if (!line) continue;

            var parts = line.split('|');
            if (parts.length < 6) continue; // Basic validation

            var time = parts[0];
            var quoteTimePhrase = parts[2];
            // Reconstruct Quote if it contained pipes (naive approach, assume last 3 columns are Title, Author, SFW)
            // Actually, let's stick to index, assuming strict format.
            var quoteText = parts[3];
            var title = parts[4];
            var author = parts[5];
            var sfw = parts[6] || "";

            // Simple storage
            if (!quotes[lang][time]) {
                quotes[lang][time] = [];
            }
            quotes[lang][time].push({
                quote: quoteText,
                quoteTimePhrase: quoteTimePhrase,
                title: title,
                author: author,
                sfw: sfw
            });
        }
    }

    function checkLoaded() {
        // If we have at least one language loaded, we can start showing something?
        // Or wait for both if 'both' is selected?
        // Let's just update immediately if we have data.
        if (loaded.en || loaded.de) {
            updateQuote(true);
        }
    }

    // --- Clock & Update Logic ---
    function tick() {
        var now = new Date();
        var hours = now.getHours();
        var minutes = now.getMinutes();
        
        // Pad with leading zeros
        var hStr = (hours < 10 ? '0' : '') + hours;
        var mStr = (minutes < 10 ? '0' : '') + minutes;
        var timeStr = hStr + ':' + mStr;

        // Update small clock
        elSmallClock.textContent = timeStr;

        // Update quote if minute changed
        if (timeStr !== currentMinuteStr) {
            currentMinuteStr = timeStr;
            updateQuote();
        }
    }

    function updateQuote(force) {
        if (!loaded.en && !loaded.de) return;

        var langToUse = settings.language;
        
        // Handle "Both" - random pick
        if (langToUse === 'both') {
            // Check availability for this time
            var hasEn = quotes.en[currentMinuteStr] && quotes.en[currentMinuteStr].length > 0;
            var hasDe = quotes.de[currentMinuteStr] && quotes.de[currentMinuteStr].length > 0;

            if (hasEn && hasDe) {
                langToUse = Math.random() < 0.5 ? 'en' : 'de';
            } else if (hasEn) {
                langToUse = 'en';
            } else if (hasDe) {
                langToUse = 'de';
            } else {
                // Neither has quotes for this specific minute
                // Fallback strategy?
                // Try to find ANY quote? Or show "No quote"?
                handleNoQuote(currentMinuteStr);
                return;
            }
        } else {
            // Single language selected
            if (!quotes[langToUse] || !quotes[langToUse][currentMinuteStr]) {
                handleNoQuote(currentMinuteStr);
                return;
            }
        }

        // We have a language and it has quotes
        var candidates = quotes[langToUse][currentMinuteStr];
        if (!candidates || candidates.length === 0) {
            handleNoQuote(currentMinuteStr);
            return;
        }

        // Pick random quote
        var idx = Math.floor(Math.random() * candidates.length);
        var q = candidates[idx];

        renderQuote(q);
    }

    function renderQuote(q) {
        var html = q.quote;
        // Highlight the time phrase if found
        if (q.quoteTimePhrase && html.indexOf(q.quoteTimePhrase) !== -1) {
            // Replace only the first occurrence to match the original logic
            html = html.replace(q.quoteTimePhrase, '<span class="time-highlight">' + q.quoteTimePhrase + '</span>');
        }

        elQuoteText.innerHTML = html; // InnerHTML to support <br> and our new span
        elBookTitle.textContent = q.title;
        elAuthorName.textContent = q.author;
        
        if (q.author) {
            elAuthorSeparator.classList.remove('hidden');
        } else {
            elAuthorSeparator.classList.add('hidden');
        }
        
        // Clear error if any
        elErrorMessage.classList.add('hidden');
    }

    function handleNoQuote(timeStr) {
        elQuoteText.innerHTML = "Time is " + timeStr + ".<br>No literary quote found for this exact minute.";
        elBookTitle.textContent = "";
        elAuthorName.textContent = "";
        elAuthorSeparator.classList.add('hidden');
    }

    function showError(msg) {
        elErrorMessage.textContent = msg;
        elErrorMessage.classList.remove('hidden');
    }

    // --- Settings UI ---
    function openSettings() {
        elSettingsOverlay.classList.remove('hidden');
    }

    function saveAndCloseSettings() {
        settings.language = elLangSelect.value;
        settings.showClock = elShowClockChk.checked;
        
        localStorage.setItem('tolino_clock_settings', JSON.stringify(settings));
        
        applySettingsUI();
        elSettingsOverlay.classList.add('hidden');
        
        // Force update quote to reflect language change immediately
        updateQuote(true);
    }

    // Start
    init();

})();
