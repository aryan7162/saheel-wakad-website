// Saheel Wakad - COMPLETE FIXED JavaScript with Google Sheets Integration
document.addEventListener('DOMContentLoaded', function() {
    // ====================
    // INITIAL SETUP
    // ====================
    const currentYear = new Date().getFullYear();
    document.getElementById('currentYear').textContent = currentYear;
    
    // 🚨 UPDATE THIS WITH YOUR ACTUAL DEPLOYED WEB APP URL
    const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwmRX8VfF0k1zlU1BUfjLLkwY4NFEusMriIUW9pvZId3-5ipOzSmBcwbM-3AHnx6dgHZw/exec';
    
    // ====================
    // HELPER FUNCTIONS
    // ====================
    
    // Phone validation
    function isValidPhone(phone) {
        const phoneRegex = /^[6-9][0-9]{9}$/;
        return phoneRegex.test(phone);
    }
    
    // Email validation
    function isValidEmail(email) {
        if (!email) return true; // Email is optional
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    // Clear field errors for popup forms
    function clearFieldErrors(formType) {
        const errorElements = document.querySelectorAll(`#${formType}Form .error-message`);
        errorElements.forEach(element => {
            element.textContent = '';
            element.style.display = 'none';
        });
    }
    
    // Show field error
    function showFieldError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
    }
    
    // Show validation message in popup
    function showPopupMessage(type, message, formType = '') {
        // Remove any existing messages first
        hidePopupMessage(formType);
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `popup-validation-message ${type}`;
        messageDiv.id = `${formType}PopupMessage`;
        messageDiv.style.cssText = `
            padding: 12px 15px;
            border-radius: 8px;
            margin: 15px 0;
            font-size: 0.9rem;
            font-weight: 500;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: fadeIn 0.3s ease;
            z-index: 10;
            position: relative;
            ${type === 'error' ? 'background: rgba(220, 53, 69, 0.1); color: #dc3545; border: 1px solid rgba(220, 53, 69, 0.2);' : ''}
            ${type === 'success' ? 'background: rgba(25, 135, 84, 0.1); color: #198754; border: 1px solid rgba(25, 135, 84, 0.2);' : ''}
        `;
        
        const icon = type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle';
        messageDiv.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        `;
        
        const form = document.getElementById(`${formType}Form`);
        if (form) {
            const submitBtn = form.querySelector('.submit-btn');
            if (submitBtn) {
                form.insertBefore(messageDiv, submitBtn);
            } else {
                form.appendChild(messageDiv);
            }
        }
    }
    
    // Hide popup message
    function hidePopupMessage(formType) {
        const existingMessage = document.getElementById(`${formType}PopupMessage`);
        if (existingMessage) {
            existingMessage.remove();
        }
    }
    
    // ====================
    // POPUP FORMS
    // ====================
    
    // Create popup containers
    const brochurePopup = document.createElement('div');
    brochurePopup.className = 'popup-overlay brochure-popup';
    brochurePopup.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.9);
        display: none;
        justify-content: center;
        align-items: center;
        z-index: 2000;
    `;
    
    const enquiryPopup = document.createElement('div');
    enquiryPopup.className = 'popup-overlay enquiry-popup';
    enquiryPopup.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.9);
        display: none;
        justify-content: center;
        align-items: center;
        z-index: 2000;
    `;
    
    // Create popup content
    function createPopupContent(type) {
        const isBrochure = type === 'brochure';
        const title = isBrochure ? 'Download Brochure' : 'Enquire Now';
        const submitText = isBrochure ? 'Download Brochure' : 'Submit Enquiry';
        const icon = isBrochure ? 'fa-download' : 'fa-paper-plane';
        const description = isBrochure ? 
            'Enter your details to download the exclusive brochure' : 
            'Enter your enquiry details';
        
        return `
            <div class="popup-content" style="background: #111111; padding: 40px; border-radius: 15px; max-width: 500px; width: 90%; max-height: 90vh; overflow-y: auto; border: 2px solid #D4AF37; position: relative; box-shadow: 0 20px 60px rgba(212, 175, 55, 0.2);">
                <button class="popup-close-btn" style="position: absolute; top: 15px; right: 15px; background: none; border: none; color: #D4AF37; font-size: 1.5rem; cursor: pointer; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border-radius: 50%; transition: all 0.3s;">
                    <i class="fas fa-times"></i>
                </button>
                
                <h3 style="color: #D4AF37; margin-bottom: 20px; text-align: center; font-size: 1.8rem;">
                    <i class="fas ${icon}"></i> ${title}
                </h3>
                <p style="color: #CCCCCC; margin-bottom: 30px; text-align: center;">
                    ${description}
                </p>
                
                <form id="${type}Form" class="enquiry-form">
                    <div class="form-group">
                        <input type="text" id="${type}Name" name="name" placeholder="Your Name" required>
                        <div class="error-message" id="${type}NameError" style="display: none; color: #dc3545; font-size: 0.85rem; margin-top: 5px;"></div>
                    </div>
                    
                    <div class="form-group">
                        <input type="tel" id="${type}Phone" name="phone" placeholder="Your Phone Number (10 digits)" required maxlength="10">
                        <div class="error-message" id="${type}PhoneError" style="display: none; color: #dc3545; font-size: 0.85rem; margin-top: 5px;"></div>
                    </div>
                    
                    <div class="form-group">
                        <input type="email" id="${type}Email" name="email" placeholder="Your Email (Optional)">
                        <div class="error-message" id="${type}EmailError" style="display: none; color: #dc3545; font-size: 0.85rem; margin-top: 5px;"></div>
                    </div>
                    
                    ${!isBrochure ? `
                    <div class="form-group">
                        <textarea id="enquiryMessage" name="message" placeholder="Your Message / Enquiry Reason" rows="4" style="width: 100%; padding: 12px 15px; background: #1a1a1a; border: 1px solid #444; border-radius: 5px; color: #fff; font-size: 1rem; font-family: 'Montserrat', sans-serif;"></textarea>
                        <div class="error-message" id="enquiryMessageError" style="display: none; color: #dc3545; font-size: 0.85rem; margin-top: 5px;"></div>
                    </div>
                    ` : ''}
                    
                    <div class="form-group">
                        <select id="${type}Configuration" name="configuration" style="width: 100%; padding: 12px 15px; background: #1a1a1a; border: 1px solid #444; border-radius: 5px; color: #fff; font-size: 1rem;">
                            <option value="" selected>Interested Configuration (Optional)</option>
                            <option value="2 BHK">2 BHK</option>
                            <option value="3 BHK">3 BHK</option>
                            <option value="4 BHK">4 BHK</option>
                        </select>
                    </div>
                    
                    <button type="submit" class="submit-btn" id="${type}SubmitBtn" style="width: 100%; padding: 15px; background: linear-gradient(135deg, #D4AF37, #b8941f); color: #111; border: none; border-radius: 8px; font-size: 1.1rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 20px; transition: all 0.3s;">
                        <i class="fas ${icon}"></i>
                        <span>${submitText}</span>
                    </button>
                </form>
                
                <div class="form-note" style="margin-top: 20px; text-align: center; color: #888; font-size: 0.9rem;">
                    <p><i class="fas fa-info-circle"></i> By submitting, you agree to our <a href="privacy-policy.html" class="policy-link" style="color: #D4AF37;">Privacy Policy</a> and <a href="terms.html" class="policy-link" style="color: #D4AF37;">Terms & Conditions</a></p>
                </div>
            </div>
        `;
    }
    
    // Initialize popups
    function initPopups() {
        // Create brochure popup
        brochurePopup.innerHTML = createPopupContent('brochure');
        document.body.appendChild(brochurePopup);
        
        // Create enquiry popup
        enquiryPopup.innerHTML = createPopupContent('enquiry');
        document.body.appendChild(enquiryPopup);
        
        // Initialize forms
        initPopupForm('brochure');
        initPopupForm('enquiry');
    }
    
    // Popup form initialization
    function initPopupForm(type) {
        const form = document.getElementById(`${type}Form`);
        const submitBtn = document.getElementById(`${type}SubmitBtn`);
        
        if (!form || !submitBtn) return;
        
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Clear previous messages and errors
            clearFieldErrors(type);
            hidePopupMessage(type);
            
            // Get form values
            const name = document.getElementById(`${type}Name`).value.trim();
            const phone = document.getElementById(`${type}Phone`).value.trim();
            const email = document.getElementById(`${type}Email`).value.trim();
            const configuration = document.getElementById(`${type}Configuration`).value;
            const message = type === 'enquiry' ? document.getElementById('enquiryMessage').value.trim() : '';
            
            // Validate form
            let isValid = true;
            
            if (!name || name.length < 2) {
                showFieldError(`${type}NameError`, 'Name is required (at least 2 characters)');
                isValid = false;
            }
            
            if (!phone || !isValidPhone(phone)) {
                showFieldError(`${type}PhoneError`, 'Please enter a valid 10-digit Indian phone number');
                isValid = false;
            }
            
            if (email && !isValidEmail(email)) {
                showFieldError(`${type}EmailError`, 'Please enter a valid email address');
                isValid = false;
            }
            
            if (type === 'enquiry' && !message) {
                showFieldError('enquiryMessageError', 'Please enter your enquiry message');
                isValid = false;
            }
            
            if (!isValid) {
                showPopupMessage('error', 'Please check the form for errors', type);
                return;
            }
            
            // Disable submit button and show loading state
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            submitBtn.style.opacity = '0.7';
            submitBtn.style.cursor = 'not-allowed';
            
            // Prepare form data
            const formData = {
                name: name,
                phone: phone,
                email: email || '',
                configuration: configuration || 'Not specified',
                source: type === 'brochure' ? 'Brochure Popup Form' : 'Enquiry Popup Form'
            };
            
            // Show success message
            showPopupMessage('success', 'Thank you! Processing your request...', type);
            
            try {
                // Send to Google Sheets
                await sendToGoogleSheets(formData);
                
                // Download brochure if applicable
                if (type === 'brochure') {
                    downloadBrochure();
                }
                
                // Close popup and redirect after delay
                setTimeout(() => {
                    closePopup(type);
                    window.location.href = 'thank-you.html';
                }, 2000);
                
            } catch (error) {
                console.error('Form error:', error);
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnContent;
                showPopupMessage('error', 'Submission failed. Please try again.', type);
            }
        });
    }
    
    // Popup controls
    function openPopup(type) {
        const popup = type === 'brochure' ? brochurePopup : enquiryPopup;
        popup.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        
        // Clear any previous messages
        clearFieldErrors(type);
        hidePopupMessage(type);
    }
    
    function closePopup(type) {
        const popup = type === 'brochure' ? brochurePopup : enquiryPopup;
        popup.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Reset form
        const form = document.getElementById(`${type}Form`);
        if (form) {
            form.reset();
        }
    }
    
    // Popup close handlers
    document.addEventListener('click', function(e) {
        if (e.target.closest('.brochure-popup .popup-close-btn') || e.target === brochurePopup) {
            closePopup('brochure');
        }
        if (e.target.closest('.enquiry-popup .popup-close-btn') || e.target === enquiryPopup) {
            closePopup('enquiry');
        }
    });
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (brochurePopup.style.display === 'flex') closePopup('brochure');
            if (enquiryPopup.style.display === 'flex') closePopup('enquiry');
        }
    });
    
    // ====================
    // BUTTON EVENT HANDLERS
    // ====================
    
    // Download brochure buttons
    document.querySelectorAll('.download-brochure').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            openPopup('brochure');
        });
    });
    
    // Enquire now buttons
    document.querySelectorAll('.enquire-now').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            openPopup('enquiry');
        });
    });
    
    // Navigation CTA button
    const ctaNav = document.querySelector('.cta-nav .cta-button');
    if (ctaNav) {
        ctaNav.addEventListener('click', function(e) {
            e.preventDefault();
            openPopup('enquiry');
        });
    }
    
    // ====================
    // MAIN CONTACT FORM
    // ====================
    const enquiryForm = document.getElementById('enquiryForm');
    if (enquiryForm) {
        const mainSubmitBtn = document.getElementById('submitBtn');
        
        enquiryForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Get form values
            const name = document.getElementById('name').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const configuration = document.getElementById('configuration').value;
            
            // Clear previous errors
            document.getElementById('nameError').textContent = '';
            document.getElementById('phoneError').textContent = '';
            
            // Hide any existing messages
            const formError = document.getElementById('formError');
            const formSuccess = document.getElementById('formSuccess');
            if (formError) formError.style.display = 'none';
            if (formSuccess) formSuccess.style.display = 'none';
            
            // Validate
            let hasError = false;
            
            if (!name || name.length < 2) {
                document.getElementById('nameError').textContent = 'Please enter a valid name (at least 2 characters)';
                document.getElementById('nameError').style.display = 'block';
                hasError = true;
            }
            
            if (!phone || !isValidPhone(phone)) {
                document.getElementById('phoneError').textContent = 'Please enter a valid 10-digit Indian phone number';
                document.getElementById('phoneError').style.display = 'block';
                hasError = true;
            }
            
            if (hasError) return;
            
            // Disable submit button
            const originalText = mainSubmitBtn.innerHTML;
            mainSubmitBtn.disabled = true;
            mainSubmitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            
            try {
                // Prepare form data
                const formData = {
                    name: name,
                    phone: phone,
                    email: '',
                    configuration: configuration || 'Not specified',
                    source: 'Main Contact Form'
                };
                
                // Send to Google Sheets
                await sendToGoogleSheets(formData);
                
                // Show success message
                showMainSuccess('Form submitted successfully! Downloading brochure...');
                
                // Download brochure
                downloadBrochure();
                
                // Open WhatsApp
                setTimeout(() => {
                    const whatsappMessage = generateWhatsAppMessage(name, phone, configuration);
                    const whatsappURL = `https://wa.me/919699517767?text=${encodeURIComponent(whatsappMessage)}`;
                    window.open(whatsappURL, '_blank');
                }, 500);
                
                // Redirect after 2 seconds
                setTimeout(() => {
                    window.location.href = 'thank-you.html';
                }, 2000);
                
            } catch (error) {
                console.error('Form error:', error);
                showMainError('Submission failed. Please try again.');
                mainSubmitBtn.disabled = false;
                mainSubmitBtn.innerHTML = originalText;
            }
        });
    }
    
    // ====================
    // GOOGLE SHEETS INTEGRATION - FIXED
    // ====================
    
    async function sendToGoogleSheets(formData) {
        try {
            // Use URLSearchParams for form-urlencoded data (works better with Google Apps Script)
            const params = new URLSearchParams();
            params.append('name', formData.name || '');
            params.append('phone', formData.phone || '');
            params.append('email', formData.email || '');
            params.append('configuration', formData.configuration || 'Not specified');
            params.append('source', formData.source || 'Website Form');
            
            // FIX: Use 'no-cors' mode and don't set Content-Type header
            // This prevents CORS preflight issues with Google Apps Script
            await fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors', // This is required
                body: params.toString()
                // Don't set Content-Type header - let browser set it automatically
            });
            
            console.log('✅ Data sent to Google Sheets');
            return true;
            
        } catch (error) {
            console.log('⚠️ Google Sheets submission error (non-blocking):', error);
            // Don't throw error - continue with form flow
            return true;
        }
    }
    
    // Download brochure function
    function downloadBrochure() {
        try {
            const link = document.createElement('a');
            link.href = 'brochures/saheel-wakad-brochure.pdf';
            link.download = 'Saheel-Wakad-Brochure.pdf';
            link.style.display = 'none';
            
            document.body.appendChild(link);
            link.click();
            
            setTimeout(() => {
                document.body.removeChild(link);
            }, 1000);
            
            console.log('✅ Brochure download triggered');
            
        } catch (error) {
            console.log('⚠️ Brochure download error:', error);
        }
    }
    
    // Generate WhatsApp message
    function generateWhatsAppMessage(name, phone, config) {
        let message = `Hello Saheel Wakad,\n\n`;
        message += `I'm interested in your project.\n`;
        message += `Name: ${name}\n`;
        message += `Phone: ${phone}\n`;
        if (config && config !== '') {
            message += `Interested in: ${config}\n`;
        }
        message += `Please share more details.`;
        return message;
    }
    
    // Main form message functions
    function showMainSuccess(message) {
        const successEl = document.getElementById('formSuccess');
        const errorEl = document.getElementById('formError');
        
        if (successEl) {
            successEl.querySelector('p').textContent = message;
            successEl.style.display = 'flex';
        }
        
        if (errorEl) errorEl.style.display = 'none';
    }
    
    function showMainError(message) {
        const successEl = document.getElementById('formSuccess');
        const errorEl = document.getElementById('formError');
        const errorMessageEl = document.getElementById('errorMessage');
        
        if (errorEl && errorMessageEl) {
            errorMessageEl.textContent = message;
            errorEl.style.display = 'flex';
        }
        
        if (successEl) successEl.style.display = 'none';
    }
    
    // ====================
    // OTHER FUNCTIONALITY
    // ====================
    
    // Navbar
    const navbar = document.querySelector('.navbar');
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const backToTopBtn = document.getElementById('backToTop');
    
    if (navbar) {
        window.addEventListener('scroll', function() {
            if (window.scrollY > 100) {
                navbar.classList.add('scrolled');
                if (backToTopBtn) backToTopBtn.classList.add('visible');
            } else {
                navbar.classList.remove('scrolled');
                if (backToTopBtn) backToTopBtn.classList.remove('visible');
            }
        });
    }
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });
    }
    
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (this.classList.contains('cta-button')) return;
            if (hamburger) hamburger.classList.remove('active');
            if (navMenu) navMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
    
    // Floor Plans
    const planTabs = document.querySelectorAll('.plan-tab');
    const planDetails = document.querySelectorAll('.plan-details');
    
    if (planTabs.length > 0) {
        planTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                const planId = this.getAttribute('data-plan');
                
                planTabs.forEach(t => t.classList.remove('active'));
                planDetails.forEach(d => d.classList.remove('active'));
                
                this.classList.add('active');
                
                const targetPlan = document.getElementById(planId);
                if (targetPlan) targetPlan.classList.add('active');
            });
        });
    }
    
    // Gallery Filtering
    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    if (filterButtons.length > 0 && galleryItems.length > 0) {
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                const filter = this.getAttribute('data-filter');
                
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                galleryItems.forEach(item => {
                    if (filter === 'all' || item.classList.contains(filter)) {
                        item.style.display = 'block';
                        setTimeout(() => {
                            item.style.opacity = '1';
                            item.style.transform = 'scale(1)';
                        }, 50);
                    } else {
                        item.style.opacity = '0';
                        item.style.transform = 'scale(0.8)';
                        setTimeout(() => {
                            item.style.display = 'none';
                        }, 300);
                    }
                });
            });
        });
    }
    
    // WhatsApp buttons
    document.querySelectorAll('#whatsappIcon, .direct-whatsapp-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const message = 'Hi, I am interested in Saheel Wakad project. Please share details.';
            const whatsappURL = `https://wa.me/919699517767?text=${encodeURIComponent(message)}`;
            window.open(whatsappURL, '_blank');
        });
    });
    
    document.querySelectorAll('.whatsapp-enquiry').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const configType = this.getAttribute('data-config') || 'your project';
            const message = `Hi, I'm interested in ${configType} configuration at Saheel Wakad. Please share details.`;
            const whatsappURL = `https://wa.me/919699517767?text=${encodeURIComponent(message)}`;
            window.open(whatsappURL, '_blank');
        });
    });
    
    // Back to top
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', function() {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
    
    // Smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            if (href === '#' || this.classList.contains('filter-btn') || 
                this.classList.contains('plan-tab') || this.classList.contains('whatsapp-enquiry') ||
                this.classList.contains('download-brochure') || this.classList.contains('enquire-now') ||
                this.classList.contains('cta-button')) {
                return;
            }
            
            e.preventDefault();
            
            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                const navbarHeight = navbar ? navbar.offsetHeight : 0;
                const targetPosition = targetElement.offsetTop - navbarHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                if (hamburger) hamburger.classList.remove('active');
                if (navMenu) navMenu.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    });
    
    // Animations on scroll
    const animateOnScroll = function() {
        const elements = document.querySelectorAll('.amenity-card, .configuration-card, .highlight-item, .gallery-item');
        
        elements.forEach(element => {
            const elementPosition = element.getBoundingClientRect().top;
            const screenPosition = window.innerHeight / 1.2;
            
            if (elementPosition < screenPosition) {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }
        });
    };
    
    document.querySelectorAll('.amenity-card, .configuration-card, .highlight-item, .gallery-item').forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        element.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    });
    
    window.addEventListener('scroll', animateOnScroll);
    window.addEventListener('load', animateOnScroll);
    
    // ====================
    // INITIALIZE
    // ====================
    
    // Initialize popups
    initPopups();
    
    // Trigger initial animation check
    setTimeout(animateOnScroll, 500);
    
    // Console log
    console.log('%c🏢 Saheel Wakad 🏢', 'color: #D4AF37; font-size: 24px; font-weight: bold;');
    console.log('%cWebsite JavaScript Loaded Successfully', 'color: #4CAF50; font-size: 16px;');
    console.log(`%cGoogle Script URL: ${GOOGLE_SCRIPT_URL}`, 'color: #2196F3;');
    console.log('%cForm submission WILL redirect to thank-you.html', 'color: #9C27B0; font-size: 14px;');
});