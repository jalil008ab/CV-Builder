// Logic for mapping form inputs to the real-time preview
function updatePreview() {
    // 1. Basic Info
    document.getElementById('cv-name').innerText = document.getElementById('input-name').value || 'Your Name';
    document.getElementById('cv-title').innerText = document.getElementById('input-title').value || 'Your Title';
    
    const email = document.getElementById('input-email').value;
    document.getElementById('cv-email').innerHTML = email ? `<i class="ph-fill ph-envelope-simple"></i> ${email}` : '';
    
    const phone = document.getElementById('input-phone').value;
    document.getElementById('cv-phone').innerHTML = phone ? `<i class="ph-fill ph-phone"></i> ${phone}` : '';
    
    const telegram = document.getElementById('input-telegram').value;
    document.getElementById('cv-telegram').innerHTML = telegram ? `<i class="ph-fill ph-telegram-logo"></i> ${telegram}` : '';
    
    const location = document.getElementById('input-location').value;
    document.getElementById('cv-location').innerHTML = location ? `<i class="ph-fill ph-map-pin"></i> ${location}` : '';
    
    document.getElementById('cv-summary').innerText = document.getElementById('input-summary').value;

    // 2. Skills
    const skills = document.getElementById('input-skills').value;
    const skillsList = document.getElementById('cv-skills-list');
    skillsList.innerHTML = '';
    if(skills) {
        skills.split(',').forEach(skill => {
            if(skill.trim() === '') return;
            const li = document.createElement('li');
            li.innerText = skill.trim();
            skillsList.appendChild(li);
        });
    }

    // 3. Experience Parser
    const expText = document.getElementById('input-experience').value;
    const expList = document.getElementById('cv-experience-list');
    expList.innerHTML = '';
    
    // We split experiences by an empty line
    const expBlocks = expText.split(/\n\s*\n/);
    expBlocks.forEach(block => {
        if(!block.trim()) return;
        const lines = block.split('\n');
        const headerLine = lines[0]; // Format: Company | Role | Dates
        const bodyLines = lines.slice(1).join('\n'); // The rest
        
        const div = document.createElement('div');
        div.className = 'exp-item';
        
        const headerParts = headerLine.split('|').map(s => s.trim());
        
        div.innerHTML = `
            <h4>${headerParts[0] || 'Company Name'}</h4>
            <div class="exp-meta">
                ${headerParts[1] ? headerParts[1] : 'Role'} 
                ${headerParts[2] ? ' • ' + headerParts[2] : ''}
            </div>
            <p>${bodyLines}</p>
        `;
        expList.appendChild(div);
    });

    // 4. Education Parser
    const eduText = document.getElementById('input-education').value;
    const eduList = document.getElementById('cv-education-list');
    eduList.innerHTML = '';
    
    const eduBlocks = eduText.split(/\n\s*\n/);
    eduBlocks.forEach(block => {
        if(!block.trim()) return;
        const lines = block.split('\n');
        const headerLine = lines[0];
        const bodyLines = lines.slice(1).join('\n');
        
        const div = document.createElement('div');
        div.className = 'edu-item';
        
        const headerParts = headerLine.split('|').map(s => s.trim());
        
        div.innerHTML = `
            <h4>${headerParts[0] || 'Institution Name'}</h4>
            <div class="edu-meta">
                ${headerParts[1] ? headerParts[1] : 'Degree'} 
                ${headerParts[2] ? ' • ' + headerParts[2] : ''}
            </div>
            <p>${bodyLines}</p>
        `;
        eduList.appendChild(div);
    });
}

// Add event listeners to all inputs to update live
const inputs = document.querySelectorAll('#cv-form input, #cv-form textarea');
inputs.forEach(input => {
    input.addEventListener('input', updatePreview);
});

// Run once on load to populate the preview
updatePreview();

// -----------------------------------------------------------------
// PDF Generation Logic using html2pdf.js
// -----------------------------------------------------------------
document.getElementById('download-btn').addEventListener('click', () => {
    const element = document.getElementById('cv-template');
    
    // Get the name for the file
    let fileName = document.getElementById('input-name').value.trim();
    if(!fileName) fileName = 'Resume';
    fileName = fileName.replace(/\s+/g, '_') + '_CV.pdf';

    // Options for PDF generation
    const opt = {
        margin:       0,
        filename:     fileName,
        image:        { type: 'jpeg', quality: 1 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // Change button state
    const btn = document.getElementById('download-btn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Generating PDF...';
    btn.disabled = true;

    // Temporarily remove animations, transforms, and shadows for perfect print
    // html2canvas fails heavily when elements have 3D transforms or active animations
    const originalShadow = element.style.boxShadow;
    const originalTransform = element.style.transform;
    const originalAnimation = element.style.animation;
    
    element.style.boxShadow = 'none';
    element.style.transform = 'none';
    element.style.animation = 'none';

    // Disable perspective on preview-area
    const previewArea = document.querySelector('.preview-area');
    const originalPerspective = previewArea.style.perspective;
    previewArea.style.perspective = 'none';
    
    // Generate PDF
    html2pdf().set(opt).from(element).save().then(() => {
        // Restore styles after download
        element.style.boxShadow = originalShadow;
        element.style.transform = originalTransform;
        element.style.animation = originalAnimation;
        previewArea.style.perspective = originalPerspective;

        btn.innerHTML = originalText;
        btn.disabled = false;
    });
});
