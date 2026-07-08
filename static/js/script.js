document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const themeToggle = document.getElementById('themeToggle');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('main > section');

    const predictionForm = document.getElementById('predictionForm');
    const areaSelect = document.getElementById('area');
    const itemSelect = document.getElementById('item');
    const yearInput = document.getElementById('year');
    const rainfallInput = document.getElementById('rainfall');
    const pesticidesInput = document.getElementById('pesticides');
    const temperatureInput = document.getElementById('temperature');

    const loadingOverlay = document.getElementById('loadingOverlay');
    const resultCard = document.getElementById('resultCard');
    const resetBtn = document.getElementById('resetBtn');

    const yieldVal = document.getElementById('yieldVal');
    const tonVal = document.getElementById('tonVal');
    const predictedCropName = document.getElementById('predictedCropName');
    const predictedLocation = document.getElementById('predictedLocation');
    const resultTipText = document.getElementById('resultTipText');

    /* -----------------------------------------
       1. Theme Management (Light / Dark Mode)
       ----------------------------------------- */
    const savedTheme = localStorage.getItem('theme');
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const initialTheme = savedTheme || systemTheme;
    
    setTheme(initialTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    });

    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        
        // Update Icon
        const icon = themeToggle.querySelector('i');
        if (theme === 'dark') {
            icon.className = 'fa-solid fa-sun';
        } else {
            icon.className = 'fa-solid fa-moon';
        }
    }

    /* -----------------------------------------
       2. Navigation Menu (Mobile Hamburger)
       ----------------------------------------- */
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu when clicking links
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    /* -----------------------------------------
       3. Dynamic Active Nav Link on Scroll
       ----------------------------------------- */
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.3
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));

    /* -----------------------------------------
       4. Fetch Dynamic Features from API
       ----------------------------------------- */
    async function loadFeatures() {
        try {
            const response = await fetch('/api/features');
            if (!response.ok) throw new Error('Failed to load categories');
            
            const data = await response.ok ? await response.json() : {};
            const areas = data.areas || [];
            const items = data.items || [];

            // Populate Areas
            areas.forEach(area => {
                const option = document.createElement('option');
                option.value = area;
                option.textContent = area;
                areaSelect.appendChild(option);
            });

            // Populate Items (Crops)
            items.forEach(item => {
                const option = document.createElement('option');
                option.value = item;
                // Prettify name e.g. "Rice, paddy" -> "Rice" or display as is
                option.textContent = item;
                itemSelect.appendChild(option);
            });

        } catch (error) {
            console.error('Error loading dropdown lists:', error);
            // Fallback options in case backend fails
            const fallbackAreas = ["India", "Brazil", "China", "United States", "Spain"];
            const fallbackItems = ["Wheat", "Rice, paddy", "Maize", "Potatoes", "Soybeans"];

            fallbackAreas.forEach(a => {
                const option = document.createElement('option');
                option.value = a;
                option.textContent = a;
                areaSelect.appendChild(option);
            });

            fallbackItems.forEach(i => {
                const option = document.createElement('option');
                option.value = i;
                option.textContent = i;
                itemSelect.appendChild(option);
            });
        }
    }

    loadFeatures();

    /* -----------------------------------------
       5. Form Validation Utilities
       ----------------------------------------- */
    const validators = {
        area: (val) => {
            if (!val) return "Please select a country.";
            return null;
        },
        item: (val) => {
            if (!val) return "Please select a crop type.";
            return null;
        },
        year: (val) => {
            const num = parseInt(val, 10);
            if (isNaN(num)) return "Prediction year is required.";
            if (num < 1990 || num > 2030) return "Year must be between 1990 and 2030.";
            return null;
        },
        rainfall: (val) => {
            const num = parseFloat(val);
            if (isNaN(num)) return "Rainfall volume is required.";
            if (num < 0) return "Rainfall must be 0 or greater.";
            return null;
        },
        pesticides: (val) => {
            const num = parseFloat(val);
            if (isNaN(num)) return "Pesticides tonnage is required.";
            if (num < 0) return "Pesticides must be 0 or greater.";
            return null;
        },
        temperature: (val) => {
            const num = parseFloat(val);
            if (isNaN(num)) return "Average temperature is required.";
            if (num < -20 || num > 60) return "Temperature must be between -20°C and 60°C.";
            return null;
        }
    };

    function validateField(input, validatorFunc, errorSpanId) {
        const errorSpan = document.getElementById(errorSpanId);
        const error = validatorFunc(input.value);
        if (error) {
            input.classList.add('is-invalid');
            errorSpan.textContent = error;
            return false;
        } else {
            input.classList.remove('is-invalid');
            errorSpan.textContent = "";
            return true;
        }
    }

    // Attach real-time validation on blur/change
    areaSelect.addEventListener('change', () => validateField(areaSelect, validators.area, 'areaError'));
    itemSelect.addEventListener('change', () => validateField(itemSelect, validators.item, 'itemError'));
    yearInput.addEventListener('input', () => validateField(yearInput, validators.year, 'yearError'));
    rainfallInput.addEventListener('input', () => validateField(rainfallInput, validators.rainfall, 'rainfallError'));
    pesticidesInput.addEventListener('input', () => validateField(pesticidesInput, validators.pesticides, 'pesticidesError'));
    temperatureInput.addEventListener('input', () => validateField(temperatureInput, validators.temperature, 'temperatureError'));

    /* -----------------------------------------
       6. Form Submission & AJAX Call
       ----------------------------------------- */
    predictionForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Run all validations
        const isAreaValid = validateField(areaSelect, validators.area, 'areaError');
        const isItemValid = validateField(itemSelect, validators.item, 'itemError');
        const isYearValid = validateField(yearInput, validators.year, 'yearError');
        const isRainfallValid = validateField(rainfallInput, validators.rainfall, 'rainfallError');
        const isPesticidesValid = validateField(pesticidesInput, validators.pesticides, 'pesticidesError');
        const isTempValid = validateField(temperatureInput, validators.temperature, 'temperatureError');

        if (!isAreaValid || !isItemValid || !isYearValid || !isRainfallValid || !isPesticidesValid || !isTempValid) {
            // Scroll to the first invalid field
            const firstInvalid = document.querySelector('.is-invalid');
            if (firstInvalid) {
                firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }

        // Gather Input Data
        const payload = {
            area: areaSelect.value,
            item: itemSelect.value,
            year: parseInt(yearInput.value, 10),
            rainfall: parseFloat(rainfallInput.value),
            pesticides: parseFloat(pesticidesInput.value),
            temperature: parseFloat(temperatureInput.value)
        };

        // Show Loading Overlay
        loadingOverlay.classList.add('active');
        
        // Hide result card if previously shown (with smooth resetting)
        resultCard.classList.add('hidden');

        try {
            // Create a small delay to prevent quick flashes, making the loading animation feel natural
            const apiCall = fetch('/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const timeoutPromise = new Promise(resolve => setTimeout(resolve, 800));

            // Wait for both fetch and min timeout of 800ms
            const [response] = await Promise.all([apiCall, timeoutPromise]);

            if (!response.ok) throw new Error('Inference API error');

            const result = await response.json();
            
            // Format metrics
            const predictedYieldHgHa = Math.round(result.prediction);
            const predictedYieldTons = (predictedYieldHgHa / 10000).toFixed(2);

            // Populate Results
            predictedCropName.textContent = payload.item;
            predictedLocation.textContent = payload.area;
            
            // Generate contextual Agricultural Tip based on Yield
            resultTipText.textContent = getContextualTip(payload.item, predictedYieldTons, payload.temperature);

            // Open result card
            resultCard.classList.remove('hidden');

            // Count-up animations
            animateValue(yieldVal, 0, predictedYieldHgHa, 1200);
            animateValueDecimal(tonVal, 0.0, parseFloat(predictedYieldTons), 1200);

            // Scroll result card into view smoothly
            setTimeout(() => {
                resultCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);

        } catch (error) {
            console.error('Prediction failed:', error);
            alert('Prediction service is currently busy. Please verify inputs and try again.');
        } finally {
            // Hide Loader
            loadingOverlay.classList.remove('active');
        }
    });

    /* -----------------------------------------
       7. Reset Button Click Handler
       ----------------------------------------- */
    resetBtn.addEventListener('click', () => {
        // Reset form controls
        predictionForm.reset();
        
        // Remove error states
        const inputs = predictionForm.querySelectorAll('.form-input');
        inputs.forEach(input => input.classList.remove('is-invalid'));
        
        const errors = predictionForm.querySelectorAll('.error-msg');
        errors.forEach(err => err.textContent = '');

        // Hide result card
        resultCard.classList.add('hidden');

        // Scroll back to top of form
        predictionForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    /* -----------------------------------------
       8. Animation & Supporting Functions
       ----------------------------------------- */
    function animateValue(element, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const current = Math.floor(progress * (end - start) + start);
            element.textContent = current.toLocaleString();
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                element.textContent = end.toLocaleString();
            }
        };
        window.requestAnimationFrame(step);
    }

    function animateValueDecimal(element, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const current = (progress * (end - start) + start).toFixed(2);
            element.textContent = `${current} t/ha`;
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                element.textContent = `${end.toFixed(2)} t/ha`;
            }
        };
        window.requestAnimationFrame(step);
    }

    function getContextualTip(crop, yieldTons, temp) {
        const cropClean = crop.split(',')[0].toLowerCase().trim();
        if (yieldTons < 1.5) {
            return `Low yield prediction for ${cropClean}. Check if the average temperature (${temp}°C) or rainfall levels match optimal germination thresholds for this region.`;
        } else if (yieldTons >= 1.5 && yieldTons < 5.0) {
            return `Moderate productivity predicted. Increasing soil nitrogen testing and implementing micro-irrigation systems may help boost crop density.`;
        } else {
            return `Excellent yield prediction! This environmental profile offers superb conditions for ${cropClean} growth. Proceed with standard crop-rotation designs.`;
        }
    }
});
