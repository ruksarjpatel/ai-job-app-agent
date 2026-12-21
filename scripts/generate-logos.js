const fs = require('fs');
const path = require('path');

const logosDir = path.join(__dirname, '..', 'public', 'logos');
if (!fs.existsSync(logosDir)) {
  fs.mkdirSync(logosDir, { recursive: true });
}

// Crisp inline SVG data formatted as valid XML images
const svgLogos = {
  greenhouse: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#00B2A9"/>
    <path d="M30 70 V35 C30 26.7 36.7 20 45 20 H55 C63.3 20 70 26.7 70 35 V70 H55 V42 C55 38.1 51.9 35 48 35 H45 C41.1 35 38 38.1 38 42 V70 H30 Z" fill="#FFFFFF"/>
    <circle cx="62" cy="30" r="6" fill="#244B47"/>
  </svg>`,
  lever: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#1F2937"/>
    <path d="M28 25 H42 V62 H72 V75 H28 V25 Z" fill="#22D3EE"/>
  </svg>`,
  wellfound: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#E11D48"/>
    <path d="M22 30 L38 72 L50 42 L62 72 L78 30 H64 L56 54 L48 32 H42 L34 54 L26 30 H22 Z" fill="#FFFFFF"/>
  </svg>`,
  workable: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#0070F3"/>
    <path d="M22 32 L36 72 H46 L54 50 L62 72 H72 L84 32 H70 L62 58 L54 36 H46 L38 58 L30 32 H22 Z" fill="#FFFFFF"/>
  </svg>`,
  ashby: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#6366F1"/>
    <path d="M50 20 L80 75 H64 L57 60 H43 L36 75 H20 L50 20 Z M50 38 L46 50 H54 L50 38 Z" fill="#FFFFFF"/>
  </svg>`,
  smartrecruiters: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#059669"/>
    <circle cx="50" cy="35" r="14" fill="#FFFFFF"/>
    <path d="M26 75 C26 58 37 48 50 48 C63 48 74 58 74 75 H26 Z" fill="#FFFFFF"/>
  </svg>`,
  workday: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#0866FF"/>
    <path d="M25 68 C25 45 40 32 50 32 C60 32 75 45 75 68 H62 C62 52 56 44 50 44 C44 44 38 52 38 68 H25 Z" fill="#FACC15"/>
  </svg>`
};

// Write exact target filenames requested
fs.writeFileSync(path.join(logosDir, 'greenhouse.png'), svgLogos.greenhouse);
fs.writeFileSync(path.join(logosDir, 'lever.png'), svgLogos.lever);
fs.writeFileSync(path.join(logosDir, 'wellfound.png'), svgLogos.wellfound);
fs.writeFileSync(path.join(logosDir, 'workable.jpg'), svgLogos.workable);

// Also write .svg versions for maximum compatibility
fs.writeFileSync(path.join(logosDir, 'greenhouse.svg'), svgLogos.greenhouse);
fs.writeFileSync(path.join(logosDir, 'lever.svg'), svgLogos.lever);
fs.writeFileSync(path.join(logosDir, 'wellfound.svg'), svgLogos.wellfound);
fs.writeFileSync(path.join(logosDir, 'workable.svg'), svgLogos.workable);
fs.writeFileSync(path.join(logosDir, 'ashby.svg'), svgLogos.ashby);
fs.writeFileSync(path.join(logosDir, 'smartrecruiters.svg'), svgLogos.smartrecruiters);
fs.writeFileSync(path.join(logosDir, 'workday.svg'), svgLogos.workday);

console.log('Successfully generated platform logos in public/logos/!');
