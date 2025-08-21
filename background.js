// Background service worker for Workday Resume Autofill
chrome.runtime.onInstalled.addListener(() => {
    console.log('Workday Resume Autofill extension installed');
    
    // Initialize default resume data if not exists
    chrome.storage.local.get(['resumeData'], (result) => {
        if (!result.resumeData) {
            const defaultResumeData = {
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
            
            chrome.storage.local.set({ resumeData: defaultResumeData });
        }
    });
});

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
    // Open popup or settings if needed
    console.log('Extension icon clicked on tab:', tab.url);
});
