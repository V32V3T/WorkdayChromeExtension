document.addEventListener('DOMContentLoaded', function() {
    const autofillBtn = document.getElementById('autofillBtn');
    const settingsBtn = document.getElementById('settingsBtn');
    const debugBtn = document.getElementById('debugBtn');
    const statusIndicator = document.getElementById('statusIndicator');
    const statusText = statusIndicator.querySelector('.status-text');
    const statusDot = statusIndicator.querySelector('.status-dot');

    // Load resume data on popup open
    loadResumeData();

    // Autofill button click handler
    autofillBtn.addEventListener('click', async function() {
        try {
            setStatus('Autofilling...', 'loading');
            autofillBtn.classList.add('loading');

            // Get current active tab
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            // Check if we're on a Workday site
            if (!tab.url.includes('workday.com') && !tab.url.includes('myworkdayjobs.com')) {
                throw new Error('Not on a Workday site');
            }

            console.log('Sending autofill message to content script...');
            
            // First, try to check if content script is loaded
            try {
                const pingResponse = await chrome.tabs.sendMessage(tab.id, {
                    action: 'ping'
                });
                console.log('Content script is loaded:', pingResponse);
            } catch (error) {
                console.log('Content script not responding, attempting to inject...');
                // Try to inject the content script manually
                await chrome.scripting.executeScript({
                    target: { tabId: tab.id },
                    files: ['content.js']
                });
            }
            
            // Send message to content script to autofill
            const response = await chrome.tabs.sendMessage(tab.id, {
                action: 'autofillForm'
            });

            console.log('Response from content script:', response);

            if (response && response.success) {
                setStatus('Form filled successfully!', 'success');
                setTimeout(() => setStatus('Ready', 'ready'), 2000);
            } else {
                const errorMessage = response ? response.error : 'No response from content script';
                console.error('Autofill failed:', errorMessage);
                throw new Error(errorMessage || 'Failed to fill form');
            }

        } catch (error) {
            console.error('Autofill error:', error);
            setStatus('Error: ' + error.message, 'error');
            setTimeout(() => setStatus('Ready', 'ready'), 3000);
        } finally {
            autofillBtn.classList.remove('loading');
        }
    });

    // Settings button click handler
    settingsBtn.addEventListener('click', function() {
        chrome.tabs.create({ url: 'settings.html' });
    });

    // Debug button click handler
    debugBtn.addEventListener('click', async function() {
        try {
            setStatus('Debugging...', 'loading');
            
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (!tab.url.includes('workday.com') && !tab.url.includes('myworkdayjobs.com')) {
                throw new Error('Not on a Workday site');
            }

            const response = await chrome.tabs.sendMessage(tab.id, {
                action: 'debugFields'
            });

            if (response.fields) {
                console.log('Available fields:', response.fields);
                setStatus(`Found ${response.fields.length} fields`, 'success');
                setTimeout(() => setStatus('Ready', 'ready'), 2000);
            } else {
                throw new Error('No fields found');
            }

        } catch (error) {
            console.error('Debug error:', error);
            setStatus('Debug failed: ' + error.message, 'error');
            setTimeout(() => setStatus('Ready', 'ready'), 3000);
        }
    });

    // Status management
    function setStatus(message, type) {
        statusText.textContent = message;
        statusIndicator.className = 'status-indicator';
        
        switch (type) {
            case 'loading':
                statusIndicator.classList.add('loading');
                statusDot.style.background = '#ffc107';
                break;
            case 'success':
                statusIndicator.classList.add('success');
                statusDot.style.background = '#28a745';
                break;
            case 'error':
                statusIndicator.classList.add('error');
                statusDot.style.background = '#dc3545';
                break;
            default:
                statusDot.style.background = '#28a745';
        }
    }

    // Load resume data from storage
    async function loadResumeData() {
        try {
            const result = await chrome.storage.local.get(['resumeData']);
            const resumeData = result.resumeData || getDefaultResumeData();
            
            // Update UI with resume data
            document.getElementById('resumeName').textContent = resumeData.name || 'Not set';
            document.getElementById('resumeEmail').textContent = resumeData.email || 'Not set';
            document.getElementById('resumePhone').textContent = resumeData.phone || 'Not set';
            document.getElementById('resumeLinkedIn').textContent = 
                resumeData.social?.linkedin ? 'Set' : 'Not set';
            document.getElementById('resumeGitHub').textContent = 
                resumeData.social?.github ? 'Set' : 'Not set';
            document.getElementById('resumeExperience').textContent = 
                resumeData.experience ? `${resumeData.experience.length} positions` : 'Not set';
            
        } catch (error) {
            console.error('Error loading resume data:', error);
        }
    }

    // Default resume data template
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
            education: [
                {
                    school: 'University of Example',
                    degree: 'Bachelor of Science in Computer Science',
                    graduationDate: '2020-05',
                    gpa: '3.8'
                }
            ],
            experience: [
                {
                    company: 'Tech Company Inc',
                    position: 'Software Engineer',
                    startDate: '2020-06',
                    endDate: '2023-12',
                    description: 'Developed web applications using React, Node.js, and Python. Led team of 3 developers.'
                }
            ],
            skills: ['JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'Git'],
            languages: ['English (Native)', 'Spanish (Conversational)']
        };
    }
});
