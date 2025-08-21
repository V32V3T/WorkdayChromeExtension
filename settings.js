document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('resumeForm');
    const addEducationBtn = document.getElementById('addEducation');
    const addExperienceBtn = document.getElementById('addExperience');
    const resetBtn = document.getElementById('resetBtn');
    const statusMessage = document.getElementById('statusMessage');

    let educationCount = 1;
    let experienceCount = 1;

    // Load existing resume data
    loadResumeData();

    // Form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        try {
            const formData = collectFormData();
            await saveResumeData(formData);
            showStatus('Resume data saved successfully!', 'success');
        } catch (error) {
            console.error('Error saving resume data:', error);
            showStatus('Error saving resume data: ' + error.message, 'error');
        }
    });

    // Add education entry
    addEducationBtn.addEventListener('click', function() {
        educationCount++;
        const container = document.getElementById('educationContainer');
        const newEntry = createEducationEntry(educationCount);
        container.appendChild(newEntry);
    });

    // Add experience entry
    addExperienceBtn.addEventListener('click', function() {
        experienceCount++;
        const container = document.getElementById('experienceContainer');
        const newEntry = createExperienceEntry(experienceCount);
        container.appendChild(newEntry);
    });

    // Reset to default
    resetBtn.addEventListener('click', function() {
        if (confirm('Are you sure you want to reset to default data? This will overwrite your current settings.')) {
            loadDefaultData();
        }
    });

    // Load resume data from storage
    async function loadResumeData() {
        try {
            const result = await chrome.storage.local.get(['resumeData']);
            const resumeData = result.resumeData || getDefaultResumeData();
            populateForm(resumeData);
        } catch (error) {
            console.error('Error loading resume data:', error);
            loadDefaultData();
        }
    }

    // Populate form with data
    function populateForm(data) {
        // Personal info
        document.getElementById('name').value = data.name || '';
        document.getElementById('email').value = data.email || '';
        document.getElementById('phone').value = data.phone || '';
        
        // Address
        if (data.address) {
            document.getElementById('street').value = data.address.street || '';
            document.getElementById('city').value = data.address.city || '';
            document.getElementById('state').value = data.address.state || '';
            document.getElementById('zip').value = data.address.zip || '';
        }

        // Social media
        if (data.social) {
            document.getElementById('linkedin').value = data.social.linkedin || '';
            document.getElementById('github').value = data.social.github || '';
            document.getElementById('portfolio').value = data.social.portfolio || '';
            document.getElementById('twitter').value = data.social.twitter || '';
        }

        // Education
        populateEducation(data.education || []);

        // Experience
        populateExperience(data.experience || []);

        // Skills and languages
        document.getElementById('skills').value = Array.isArray(data.skills) ? data.skills.join(', ') : '';
        document.getElementById('languages').value = Array.isArray(data.languages) ? data.languages.join(', ') : '';
    }

    // Populate education entries
    function populateEducation(educationArray) {
        const container = document.getElementById('educationContainer');
        container.innerHTML = '';

        if (educationArray.length === 0) {
            const entry = createEducationEntry(1);
            container.appendChild(entry);
            educationCount = 1;
        } else {
            educationArray.forEach((edu, index) => {
                const entry = createEducationEntry(index + 1);
                container.appendChild(entry);
                
                document.getElementById(`school${index + 1}`).value = edu.school || '';
                document.getElementById(`degree${index + 1}`).value = edu.degree || '';
                document.getElementById(`graduationDate${index + 1}`).value = formatDateForDisplay(edu.graduationDate) || '';
                document.getElementById(`gpa${index + 1}`).value = edu.gpa || '';
            });
            educationCount = educationArray.length;
        }
    }

    // Populate experience entries
    function populateExperience(experienceArray) {
        const container = document.getElementById('experienceContainer');
        container.innerHTML = '';

        if (experienceArray.length === 0) {
            const entry = createExperienceEntry(1);
            container.appendChild(entry);
            experienceCount = 1;
        } else {
            experienceArray.forEach((exp, index) => {
                const entry = createExperienceEntry(index + 1);
                container.appendChild(entry);
                
                document.getElementById(`company${index + 1}`).value = exp.company || '';
                document.getElementById(`position${index + 1}`).value = exp.position || '';
                document.getElementById(`startDate${index + 1}`).value = formatDateForDisplay(exp.startDate) || '';
                document.getElementById(`endDate${index + 1}`).value = formatDateForDisplay(exp.endDate) || '';
                document.getElementById(`description${index + 1}`).value = exp.description || '';
            });
            experienceCount = experienceArray.length;
        }
    }

    // Create education entry HTML
    function createEducationEntry(index) {
        const entry = document.createElement('div');
        entry.className = 'education-entry';
        entry.innerHTML = `
            <button type="button" class="remove-btn" onclick="this.parentElement.remove()">Remove</button>
            <div class="form-grid">
                <div class="form-group">
                    <label for="school${index}">School/University</label>
                    <input type="text" id="school${index}" name="school${index}" required>
                </div>
                <div class="form-group">
                    <label for="degree${index}">Degree</label>
                    <input type="text" id="degree${index}" name="degree${index}" required>
                </div>
                <div class="form-group">
                    <label for="graduationDate${index}">Graduation Date (MM/YYYY)</label>
                    <input type="text" id="graduationDate${index}" name="graduationDate${index}" placeholder="05/2020" required>
                </div>
                <div class="form-group">
                    <label for="gpa${index}">GPA</label>
                    <input type="text" id="gpa${index}" name="gpa${index}" placeholder="3.8">
                </div>
            </div>
        `;
        return entry;
    }

    // Create experience entry HTML
    function createExperienceEntry(index) {
        const entry = document.createElement('div');
        entry.className = 'experience-entry';
        entry.innerHTML = `
            <button type="button" class="remove-btn" onclick="this.parentElement.remove()">Remove</button>
            <div class="form-grid">
                <div class="form-group">
                    <label for="company${index}">Company</label>
                    <input type="text" id="company${index}" name="company${index}" required>
                </div>
                <div class="form-group">
                    <label for="position${index}">Position</label>
                    <input type="text" id="position${index}" name="position${index}" required>
                </div>
                <div class="form-group">
                    <label for="startDate${index}">Start Date (MM/YYYY)</label>
                    <input type="text" id="startDate${index}" name="startDate${index}" placeholder="06/2020" required>
                </div>
                <div class="form-group">
                    <label for="endDate${index}">End Date (MM/YYYY)</label>
                    <input type="text" id="endDate${index}" name="endDate${index}" placeholder="12/2023">
                </div>
            </div>
            <div class="form-group">
                <label for="description${index}">Job Description</label>
                <textarea id="description${index}" name="description${index}" rows="4" required></textarea>
            </div>
        `;
        return entry;
    }

    // Collect form data
    function collectFormData() {
        const data = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            address: {
                street: document.getElementById('street').value,
                city: document.getElementById('city').value,
                state: document.getElementById('state').value,
                zip: document.getElementById('zip').value
            },
            social: {
                linkedin: document.getElementById('linkedin').value,
                github: document.getElementById('github').value,
                portfolio: document.getElementById('portfolio').value,
                twitter: document.getElementById('twitter').value
            },
            education: [],
            experience: [],
            skills: document.getElementById('skills').value.split(',').map(s => s.trim()).filter(s => s),
            languages: document.getElementById('languages').value.split(',').map(s => s.trim()).filter(s => s)
        };

        // Collect education entries
        const educationEntries = document.querySelectorAll('.education-entry');
        educationEntries.forEach((entry, index) => {
            const school = entry.querySelector(`#school${index + 1}`).value;
            const degree = entry.querySelector(`#degree${index + 1}`).value;
            const graduationDate = formatDateForStorage(entry.querySelector(`#graduationDate${index + 1}`).value);
            const gpa = entry.querySelector(`#gpa${index + 1}`).value;

            if (school && degree) {
                data.education.push({
                    school,
                    degree,
                    graduationDate,
                    gpa
                });
            }
        });

        // Collect experience entries
        const experienceEntries = document.querySelectorAll('.experience-entry');
        experienceEntries.forEach((entry, index) => {
            const company = entry.querySelector(`#company${index + 1}`).value;
            const position = entry.querySelector(`#position${index + 1}`).value;
            const startDate = formatDateForStorage(entry.querySelector(`#startDate${index + 1}`).value);
            const endDate = formatDateForStorage(entry.querySelector(`#endDate${index + 1}`).value);
            const description = entry.querySelector(`#description${index + 1}`).value;

            if (company && position) {
                data.experience.push({
                    company,
                    position,
                    startDate,
                    endDate,
                    description
                });
            }
        });

        return data;
    }

    // Save resume data to storage
    async function saveResumeData(data) {
        await chrome.storage.local.set({ resumeData: data });
    }

    // Load default data
    function loadDefaultData() {
        const defaultData = getDefaultResumeData();
        populateForm(defaultData);
        showStatus('Reset to default data', 'success');
    }

    // Get default resume data
    function getDefaultResumeData() {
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
                description: 'Developed web applications using React, Node.js, and Python. Led team of 3 developers.'
            }],
            skills: ['JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'Git'],
            languages: ['English (Native)', 'Spanish (Conversational)']
        };
    }

    // Format date for display (MM/YYYY)
    function formatDateForDisplay(dateString) {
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
            console.error('Error formatting date for display:', error);
            return dateString; // Return as-is if error
        }
    }

    // Format date for storage (YYYY-MM)
    function formatDateForStorage(dateString) {
        if (!dateString) return '';
        
        try {
            // Handle MM/YYYY format
            if (dateString.match(/^\d{2}\/\d{4}$/)) {
                const [month, year] = dateString.split('/');
                return `${year}-${month}`;
            }
            
            // Handle YYYY-MM format (already formatted)
            if (dateString.match(/^\d{4}-\d{2}$/)) {
                return dateString;
            }
            
            // Handle other date formats
            const date = new Date(dateString);
            if (!isNaN(date.getTime())) {
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const year = date.getFullYear();
                return `${year}-${month}`;
            }
            
            return dateString; // Return as-is if can't parse
        } catch (error) {
            console.error('Error formatting date for storage:', error);
            return dateString; // Return as-is if error
        }
    }

    // Show status message
    function showStatus(message, type) {
        statusMessage.textContent = message;
        statusMessage.className = `status-message ${type}`;
        
        setTimeout(() => {
            statusMessage.style.display = 'none';
        }, 3000);
    }
});
