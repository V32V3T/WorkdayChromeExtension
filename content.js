// Content script for Workday Resume Autofill
class WorkdayFormFiller {
    constructor() {
        this.resumeData = null;
        this.formDetected = false;
        this.init();
    }

    async init() {
        console.log('WorkdayFormFiller initializing...');
        await this.loadResumeData();
        this.detectForm();
        this.setupMessageListener();
        console.log('WorkdayFormFiller initialized successfully');
    }

    async loadResumeData() {
        try {
            const result = await chrome.storage.local.get(['resumeData']);
            this.resumeData = result.resumeData || this.getDefaultResumeData();
        } catch (error) {
            console.error('Error loading resume data:', error);
            this.resumeData = this.getDefaultResumeData();
        }
    }

    detectForm() {
        // Enhanced Workday form detection for different implementations
        const formSelectors = [
            'form[data-automation-id*="job-application"]',
            'form[data-automation-id*="application"]',
            '.job-application-form',
            '[data-automation-id*="personal-info"]',
            '[data-automation-id*="contact-info"]',
            // Additional selectors for different Workday implementations
            'form[data-automation-id*="form"]',
            '[data-automation-id*="form"]',
            '.wd-form',
            '.application-form',
            // Generic form detection for Workday sites
            'form',
            '[role="form"]',
            '[data-automation-id]'
        ];

        // Check if we're on a Workday site first
        const isWorkdaySite = window.location.hostname.includes('workday.com') || 
                             window.location.hostname.includes('myworkdayjobs.com');

        if (isWorkdaySite) {
            // More permissive detection for Workday sites
            this.formDetected = formSelectors.some(selector => 
                document.querySelector(selector)
            ) || document.querySelectorAll('input, textarea, select').length > 0;

            if (this.formDetected) {
                console.log('Workday form detected');
                this.highlightForm();
            } else {
                console.log('No Workday form detected, but on Workday site');
            }
        } else {
            this.formDetected = false;
        }
    }

    highlightForm() {
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            form.style.border = '2px solid #667eea';
            form.style.borderRadius = '8px';
            form.style.padding = '10px';
        });
    }

    setupMessageListener() {
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
            console.log('Content script received message:', request);
            
            if (request.action === 'ping') {
                sendResponse({ status: 'alive', timestamp: Date.now() });
                return true;
            } else if (request.action === 'autofillForm') {
                this.autofillForm().then(result => {
                    sendResponse(result);
                });
                return true; // Keep message channel open for async response
            } else if (request.action === 'debugFields') {
                // Debug action to list all available fields
                const fields = this.debugAvailableFields();
                sendResponse({ fields });
                return true;
            }
        });
    }

    debugAvailableFields() {
        const fields = [];
        const inputs = document.querySelectorAll('input, textarea, select');
        
        inputs.forEach((input, index) => {
            if (input.offsetParent && !input.disabled) { // Only visible fields
                fields.push({
                    index,
                    tagName: input.tagName,
                    type: input.type || 'N/A',
                    name: input.name || 'N/A',
                    id: input.id || 'N/A',
                    placeholder: input.placeholder || 'N/A',
                    'data-automation-id': input.getAttribute('data-automation-id') || 'N/A',
                    'aria-label': input.getAttribute('aria-label') || 'N/A',
                    title: input.title || 'N/A'
                });
            }
        });
        
        console.log('Available fields on page:', fields);
        return fields;
    }

    async autofillForm() {
        try {
            // Check if we're on a Workday site
            const isWorkdaySite = window.location.hostname.includes('workday.com') || 
                                 window.location.hostname.includes('myworkdayjobs.com');

            if (!isWorkdaySite) {
                return { success: false, error: 'Not on a Workday site' };
            }

            // Try to fill fields even if form detection was strict
            const filledFields = await this.fillPersonalInfo();
            await this.fillEducation();
            await this.fillExperience();
            await this.fillSkills();
            await this.fillSocialMedia();

            if (filledFields > 0) {
                return {
                    success: true,
                    message: `Filled ${filledFields} fields successfully`,
                    fieldsFilled: filledFields
                };
            } else {
                return { 
                    success: false, 
                    error: 'No matching form fields found. The form structure may be different than expected.' 
                };
            }

        } catch (error) {
            console.error('Autofill error:', error);
            return { success: false, error: error.message };
        }
    }

    async fillPersonalInfo() {
        let filledCount = 0;
        const mappings = {
            'firstName': this.resumeData.name.split(' ')[0],
            'lastName': this.resumeData.name.split(' ').slice(1).join(' '),
            'email': this.resumeData.email,
            'phone': this.resumeData.phone,
            'address': this.resumeData.address.street,
            'city': this.resumeData.address.city,
            'state': this.resumeData.address.state,
            'zipCode': this.resumeData.address.zip
        };

        // Additional field name variations for Workday forms
        const additionalMappings = {
            'state': ['state', 'province', 'region', 'stateProvince'],
            'zipCode': ['zipCode', 'zip', 'postalCode', 'postal', 'zipcode']
        };

        console.log('Attempting to fill personal info fields...');
        
        for (const [fieldName, value] of Object.entries(mappings)) {
            let field = this.findField(fieldName);
            
            // If not found, try additional variations for state and zipCode
            if (!field && additionalMappings[fieldName]) {
                for (const variation of additionalMappings[fieldName]) {
                    field = this.findField(variation);
                    if (field) {
                        console.log(`Found field for ${fieldName} using variation '${variation}':`, field);
                        break;
                    }
                }
            }
            
            if (field) {
                console.log(`Found field for ${fieldName}:`, field);
                console.log(`Field type: ${field.tagName}, contentEditable: ${field.contentEditable}, value: ${field.value}`);
                this.fillField(field, value);
                filledCount++;
            } else {
                console.log(`No field found for ${fieldName}`);
            }
        }

        console.log(`Filled ${filledCount} personal info fields`);
        return filledCount;
    }

    async fillEducation() {
        if (!this.resumeData.education || this.resumeData.education.length === 0) return;

        const education = this.resumeData.education[0];
        const mappings = {
            'school': education.school,
            'degree': education.degree,
            'graduationDate': this.formatDate(education.graduationDate),
            'gpa': education.gpa
        };

        for (const [fieldName, value] of Object.entries(mappings)) {
            const field = this.findField(fieldName);
            if (field) {
                this.fillField(field, value);
            }
        }
    }

    async fillExperience() {
        if (!this.resumeData.experience || this.resumeData.experience.length === 0) return;

        const experience = this.resumeData.experience[0];
        const mappings = {
            'company': experience.company,
            'position': experience.position,
            'startDate': this.formatDate(experience.startDate),
            'endDate': this.formatDate(experience.endDate),
            'description': experience.description
        };

        for (const [fieldName, value] of Object.entries(mappings)) {
            const field = this.findField(fieldName);
            if (field) {
                this.fillField(field, value);
            }
        }
    }

    async fillSkills() {
        if (!this.resumeData.skills || this.resumeData.skills.length === 0) return;

        const skillsText = this.resumeData.skills.join(', ');
        const field = this.findField('skills');
        if (field) {
            this.fillField(field, skillsText);
        }
    }

    async fillSocialMedia() {
        if (!this.resumeData.social) return;

        const mappings = {
            'linkedin': this.resumeData.social.linkedin,
            'github': this.resumeData.social.github,
            'portfolio': this.resumeData.social.portfolio,
            'twitter': this.resumeData.social.twitter,
            'website': this.resumeData.social.portfolio || this.resumeData.social.linkedin
        };

        // Additional field name variations for social media
        const additionalMappings = {
            'linkedin': ['linkedin', 'linkedIn', 'linked-in', 'linked_in', 'linkedinUrl', 'linkedinProfile'],
            'github': ['github', 'gitHub', 'git-hub', 'git_hub', 'githubUrl', 'githubProfile'],
            'portfolio': ['portfolio', 'website', 'personalWebsite', 'portfolioUrl', 'personalUrl'],
            'twitter': ['twitter', 'twitterUrl', 'twitterProfile', 'x', 'xTwitter']
        };

        console.log('Attempting to fill social media fields...');
        
        for (const [fieldName, value] of Object.entries(mappings)) {
            if (!value) continue; // Skip if no value provided
            
            let field = this.findField(fieldName);
            
            // If not found, try additional variations
            if (!field && additionalMappings[fieldName]) {
                for (const variation of additionalMappings[fieldName]) {
                    field = this.findField(variation);
                    if (field) {
                        console.log(`Found field for ${fieldName} using variation '${variation}':`, field);
                        break;
                    }
                }
            }
            
            if (field) {
                console.log(`Found field for ${fieldName}:`, field);
                this.fillField(field, value);
            } else {
                console.log(`No field found for ${fieldName}`);
            }
        }
    }

    findField(fieldName) {
        // Enhanced field detection for different Workday implementations
        const selectors = [
            // Workday-specific selectors - look for containers first
            `[data-automation-id*="${fieldName}"]`,
            `[data-automation-id*="${fieldName.toLowerCase()}"]`,
            `[data-automation-id*="${fieldName.toUpperCase()}"]`,
            
            // Standard form selectors
            `[name*="${fieldName}"]`,
            `[name*="${fieldName.toLowerCase()}"]`,
            `[name*="${fieldName.toUpperCase()}"]`,
            
            `[id*="${fieldName}"]`,
            `[id*="${fieldName.toLowerCase()}"]`,
            `[id*="${fieldName.toUpperCase()}"]`,
            
            // Placeholder-based selectors
            `[placeholder*="${fieldName}"]`,
            `[placeholder*="${fieldName.toLowerCase()}"]`,
            `[placeholder*="${fieldName.toUpperCase()}"]`,
            
            // Input-specific selectors
            `input[type="text"][placeholder*="${fieldName}"]`,
            `input[type="email"][placeholder*="${fieldName}"]`,
            `input[type="tel"][placeholder*="${fieldName}"]`,
            `textarea[placeholder*="${fieldName}"]`,
            
            // Label-based selectors
            `input[aria-label*="${fieldName}"]`,
            `textarea[aria-label*="${fieldName}"]`,
            
            // Workday-specific field patterns
            `[data-automation-id*="input-${fieldName}"]`,
            `[data-automation-id*="field-${fieldName}"]`,
            
            // Generic input fields
            `input[type="text"]`,
            `input[type="email"]`,
            `input[type="tel"]`,
            `textarea`
        ];

        // Try exact matches first
        for (const selector of selectors) {
            const field = document.querySelector(selector);
            if (field && this.isFieldMatch(field, fieldName)) {
                // If it's a container div, find the actual input inside it
                if (field.tagName === 'DIV' && field.getAttribute('data-automation-id')) {
                    const actualInput = this.findInputInContainer(field);
                    if (actualInput) {
                        return actualInput;
                    }
                }
                return field;
            }
        }

        // If no exact match, try partial matches
        const allInputs = document.querySelectorAll('input, textarea, select');
        for (const field of allInputs) {
            if (this.isFieldMatch(field, fieldName)) {
                return field;
            }
        }

        return null;
    }

    findInputInContainer(container) {
        console.log('Looking for input in container:', container);
        
        // Look for actual input elements inside the container
        const inputs = container.querySelectorAll('input, textarea, select');
        console.log('Found inputs in container:', inputs);
        
        for (const input of inputs) {
            if (input.offsetParent && !input.disabled && !input.readOnly) {
                console.log('Found valid input:', input);
                return input;
            }
        }
        
        // If no input found, look for contenteditable elements
        const contentEditable = container.querySelector('[contenteditable="true"]');
        if (contentEditable) {
            console.log('Found contenteditable element:', contentEditable);
            return contentEditable;
        }
        
        // Look deeper - sometimes inputs are nested in other divs
        const nestedInputs = container.querySelectorAll('div input, div textarea, div select');
        console.log('Found nested inputs:', nestedInputs);
        
        for (const input of nestedInputs) {
            if (input.offsetParent && !input.disabled && !input.readOnly) {
                console.log('Found valid nested input:', input);
                return input;
            }
        }
        
        // If still no input, try to find any clickable element that might be the input
        const clickableElements = container.querySelectorAll('[role="textbox"], [role="combobox"], [tabindex]');
        console.log('Found clickable elements:', clickableElements);
        
        for (const element of clickableElements) {
            if (element.offsetParent && !element.disabled) {
                console.log('Found clickable element:', element);
                return element;
            }
        }
        
        console.log('No input found in container');
        return null;
    }

    isFieldMatch(field, fieldName) {
        // Check if field is visible and not disabled
        if (!field.offsetParent || field.disabled || field.readOnly) {
            return false;
        }

        const fieldText = [
            field.name || '',
            field.id || '',
            field.placeholder || '',
            field.getAttribute('aria-label') || '',
            field.getAttribute('data-automation-id') || '',
            field.getAttribute('title') || ''
        ].join(' ').toLowerCase();

        const searchTerms = [
            fieldName.toLowerCase(),
            fieldName.replace(/([A-Z])/g, ' $1').toLowerCase(), // camelCase to words
            fieldName.replace(/([A-Z])/g, '-$1').toLowerCase()  // camelCase to kebab-case
        ];

        return searchTerms.some(term => fieldText.includes(term));
    }

    formatDate(dateString) {
        if (!dateString) return '';
        
        try {
            // Handle YYYY-MM format (from HTML month input)
            if (dateString.match(/^\d{4}-\d{2}$/)) {
                const [year, month] = dateString.split('-');
                return `${month}/${year}`;
            }
            
            // Handle MM/YYYY format (already formatted)
            if (dateString.match(/^\d{2}\/\d{4}$/)) {
                return dateString;
            }
            
            // Handle other date formats
            const date = new Date(dateString);
            if (!isNaN(date.getTime())) {
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const year = date.getFullYear();
                return `${month}/${year}`;
            }
            
            return dateString; // Return as-is if can't parse
        } catch (error) {
            console.error('Error formatting date:', error);
            return dateString; // Return as-is if error
        }
    }

    fillField(field, value) {
        try {
            console.log(`Filling field:`, field, `with value:`, value);
            
            // Trigger focus event
            field.focus();
            
            // Handle different types of input elements
            if (field.contentEditable === 'true') {
                // For contenteditable elements (like Workday uses)
                field.textContent = value;
                field.innerHTML = value;
            } else if (field.tagName === 'INPUT' || field.tagName === 'TEXTAREA' || field.tagName === 'SELECT') {
                // For standard form elements
                field.value = value;
            } else {
                // For other elements, try setting value property
                field.value = value;
            }
            
            // Trigger various events to ensure the form recognizes the change
            field.dispatchEvent(new Event('input', { bubbles: true }));
            field.dispatchEvent(new Event('change', { bubbles: true }));
            field.dispatchEvent(new Event('blur', { bubbles: true }));
            
            // Add visual feedback
            field.style.backgroundColor = '#d4edda';
            setTimeout(() => {
                field.style.backgroundColor = '';
            }, 1000);

            console.log(`Successfully filled field with value:`, value);

        } catch (error) {
            console.error(`Error filling field ${field.name || field.id}:`, error);
        }
    }

    getDefaultResumeData() {
        return {
            name: 'John Doe',
            email: 'john.doe@email.com',
            phone: '(555) 123-4567',
            address: {
                street: '123 Main St',
                city: 'Anytown',
                state: 'CA',
                zip: '12345'
            },
            social: {
                linkedin: 'https://linkedin.com/in/johndoe',
                github: 'https://github.com/johndoe',
                portfolio: 'https://johndoe.dev',
                twitter: 'https://twitter.com/johndoe'
            },
            education: [{
                school: 'University of Example',
                degree: 'Bachelor of Science in Computer Science',
                graduationDate: '05/2020',
                gpa: '3.8'
            }],
            experience: [{
                company: 'Tech Company Inc',
                position: 'Software Engineer',
                startDate: '06/2020',
                endDate: '12/2023',
                description: 'Developed web applications using React, Node.js, and Python.'
            }],
            skills: ['JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'Git']
        };
    }
}

// Initialize the form filler
console.log('Content script loading...');
new WorkdayFormFiller();
console.log('Content script loaded successfully');
