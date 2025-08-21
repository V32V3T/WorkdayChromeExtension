# Workday Resume Autofill Extension

A Chrome browser extension that automatically detects and fills Workday job application forms with your resume data, saving you time during the job application process.

## Features

- **Smart Form Detection**: Automatically detects Workday job application forms
- **Comprehensive Data Filling**: Fills personal information, education, experience, and skills
- **Customizable Resume Data**: Easy-to-use settings page to manage your resume information
- **Visual Feedback**: Highlights filled fields and provides status updates
- **Modern UI**: Clean, professional interface with responsive design

## Installation

### Method 1: Load as Unpacked Extension (Development)

1. Download or clone this repository to your local machine
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension folder
5. The extension should now appear in your extensions list

### Method 2: Create Icons (Required for Production)

Before using the extension, you'll need to create actual icon files:

1. Create 16x16, 48x48, and 128x128 PNG icons
2. Replace the placeholder files in the `icons/` folder:
   - `icons/icon16.png`
   - `icons/icon48.png`
   - `icons/icon128.png`

## Usage

### Initial Setup

1. Click the extension icon in your browser toolbar
2. Click "Settings" to configure your resume data
3. Fill in your personal information, education, work experience, and skills
4. Click "Save Resume Data" to store your information

### Using the Extension

1. Navigate to a Workday job application page
2. Click the extension icon in your browser toolbar
3. Click "Autofill Form" to automatically populate the application
4. Review the filled information and make any necessary adjustments
5. Submit your application

## Supported Fields

The extension can automatically fill the following types of fields:

### Personal Information
- First Name / Last Name
- Email Address
- Phone Number
- Street Address
- City, State, ZIP Code

### Social Media & Links
- LinkedIn Profile URL
- GitHub Profile URL
- Portfolio/Personal Website
- Twitter/X Profile URL

### Education
- School/University Name
- Degree
- Graduation Date (MM/YYYY format)
- GPA

### Work Experience
- Company Name
- Job Title/Position
- Start Date (MM/YYYY format)
- End Date (MM/YYYY format)
- Job Description

### Skills & Languages
- Technical Skills (comma-separated)
- Languages (comma-separated)

## How It Works

1. **Form Detection**: The content script scans the page for Workday form elements using common selectors
2. **Field Mapping**: Matches form fields with resume data using various selectors (data attributes, names, IDs, placeholders)
3. **Data Filling**: Programmatically fills form fields and triggers appropriate events
4. **Visual Feedback**: Highlights filled fields with a green background temporarily

## File Structure

```
WORKDAYEXTENSION/
├── manifest.json          # Extension configuration
├── popup.html             # Main popup interface
├── popup.css              # Popup styling
├── popup.js               # Popup functionality
├── content.js             # Content script for form detection and filling
├── background.js          # Background service worker
├── settings.html          # Settings page
├── settings.css           # Settings page styling
├── settings.js            # Settings page functionality
├── icons/                 # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md              # This file
```

## Technical Details

### Permissions Used
- `activeTab`: Access to the current tab
- `storage`: Store resume data locally
- `scripting`: Execute content scripts

### Host Permissions
- `*://*.workday.com/*`: Access to Workday domains
- `*://*.myworkdayjobs.com/*`: Access to Workday job sites

### Browser Compatibility
- Chrome 88+ (Manifest V3)
- Edge 88+ (Chromium-based)
- Other Chromium-based browsers

## Customization

### Adding New Field Types
To support additional field types, modify the `findField()` method in `content.js`:

```javascript
findField(fieldName) {
    const selectors = [
        `[data-automation-id*="${fieldName}"]`,
        `[name*="${fieldName}"]`,
        `[id*="${fieldName}"]`,
        `[placeholder*="${fieldName}"]`,
        // Add your custom selectors here
    ];
    // ... rest of the method
}
```

### Styling Customization
Modify the CSS files to match your preferred design:
- `popup.css` for the main popup interface
- `settings.css` for the settings page

## Troubleshooting

### Extension Not Working
1. Ensure you're on a Workday site (workday.com or myworkdayjobs.com)
2. Check that the extension is enabled in Chrome extensions
3. Try refreshing the page and clicking the extension again
4. Check the browser console for any error messages

### Fields Not Being Filled
1. Verify your resume data is saved in the settings
2. Some Workday forms may use different field names
3. The extension may need to be updated for new Workday form layouts

### Icons Not Showing
1. Create actual PNG icon files in the `icons/` folder
2. Ensure the icon files are the correct sizes (16x16, 48x48, 128x128)
3. Reload the extension after adding icons

## Privacy & Security

- All resume data is stored locally in your browser
- No data is sent to external servers
- The extension only accesses Workday domains
- Your personal information remains private

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on Workday sites
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the browser console for error messages
3. Create an issue in the repository

---

**Note**: This extension is designed to work with Workday job application forms. The effectiveness may vary depending on the specific Workday implementation used by different companies.
