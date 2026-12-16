const fs = require('fs');
const path = require('path');

const files = [
  {
    src: 'C:\\Users\\lenin\\.gemini\\antigravity\\brain\\2548b67b-004e-4a39-aac3-6e7cc5001c80\\media__1773134510742.jpg',
    dest: 'c:\\Users\\lenin\\OneDrive\\Desktop\\portfolio\\assets\\profile.jpg'
  },
  {
    src: 'C:\\Users\\lenin\\.gemini\\antigravity\\brain\\ab7971d7-fce4-43bc-afb1-624d80373584\\media__1773059109379.png',
    dest: 'c:\\Users\\lenin\\OneDrive\Desktop\\portfolio\\project-images\\student_performance.png'
  },
  {
    src: 'C:\\Users\\lenin\\.gemini\\antigravity\\brain\\ab7971d7-fce4-43bc-afb1-624d80373584\\financial_dashboard_thumbnail_1773057818623.png',
    dest: 'c:\\Users\\lenin\\OneDrive\\Desktop\\portfolio\\project-images\\financial_dashboard.png'
  },
  {
    src: 'C:\\Users\\lenin\\.gemini\antigravity\\brain\\ab7971d7-fce4-43bc-afb1-624d80373584\\sql_analysis_thumbnail_1773057877604.png',
    dest: 'c:\\Users\\lenin\\OneDrive\\Desktop\\portfolio\\project-images\\sql_analysis.png'
  },
  {
    src: 'C:\\Users\\lenin\\.gemini\\antigravity\\brain\\ab7971d7-fce4-43bc-afb1-624d80373584\\media__1773081259119.png',
    dest: 'c:\\Users\\lenin\\OneDrive\\Desktop\\portfolio\\project-images\\hr_analytics.png'
  }
];

files.forEach(f => {
  try {
    if (fs.existsSync(f.src)) {
      fs.copyFileSync(f.src, f.dest);
      console.log(`Copied ${f.src} to ${f.dest}`);
      const stats = fs.statSync(f.dest);
      console.log(`Size: ${stats.size} bytes`);
    } else {
      console.error(`Source not found: ${f.src}`);
    }
  } catch (err) {
    console.error(`Error copying ${f.src}: ${err.message}`);
  }
});
