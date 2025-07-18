#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const SITE_URL = process.env.SITE_URL || 'http://localhost:3000';
const OUTPUT_DIR = './lighthouse-reports';
const DATE = new Date().toISOString().split('T')[0];

// Create output directory if it doesn't exist
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

console.log('🚀 Starting Lighthouse Performance Audit...');
console.log(`📊 Auditing: ${SITE_URL}`);
console.log(`📁 Output: ${OUTPUT_DIR}`);

try {
  // Run Lighthouse for mobile
  console.log('\n📱 Running mobile audit...');
  execSync(`lighthouse ${SITE_URL} \
    --output=json \
    --output-path=${OUTPUT_DIR}/mobile-${DATE}.json \
    --chrome-flags="--headless" \
    --only-categories=performance,accessibility,best-practices,seo \
    --emulated-form-factor=mobile`, 
    { stdio: 'inherit' }
  );

  // Run Lighthouse for desktop
  console.log('\n🖥️  Running desktop audit...');
  execSync(`lighthouse ${SITE_URL} \
    --output=json \
    --output-path=${OUTPUT_DIR}/desktop-${DATE}.json \
    --chrome-flags="--headless" \
    --only-categories=performance,accessibility,best-practices,seo \
    --emulated-form-factor=desktop`, 
    { stdio: 'inherit' }
  );

  // Generate HTML reports
  console.log('\n📄 Generating HTML reports...');
  execSync(`lighthouse ${SITE_URL} \
    --output=html \
    --output-path=${OUTPUT_DIR}/mobile-${DATE}.html \
    --chrome-flags="--headless" \
    --only-categories=performance,accessibility,best-practices,seo \
    --emulated-form-factor=mobile`, 
    { stdio: 'inherit' }
  );

  execSync(`lighthouse ${SITE_URL} \
    --output=html \
    --output-path=${OUTPUT_DIR}/desktop-${DATE}.html \
    --chrome-flags="--headless" \
    --only-categories=performance,accessibility,best-practices,seo \
    --emulated-form-factor=desktop`, 
    { stdio: 'inherit' }
  );

  console.log('\n✅ Lighthouse audit completed successfully!');
  console.log(`📊 Reports saved in: ${OUTPUT_DIR}`);
  console.log(`📱 Mobile: mobile-${DATE}.html`);
  console.log(`🖥️  Desktop: desktop-${DATE}.html`);

  // Open the latest mobile report
  const mobileReportPath = path.join(OUTPUT_DIR, `mobile-${DATE}.html`);
  if (fs.existsSync(mobileReportPath)) {
    console.log('\n🔍 Opening mobile report...');
    execSync(`open "${mobileReportPath}"`, { stdio: 'inherit' });
  }

} catch (error) {
  console.error('❌ Lighthouse audit failed:', error.message);
  process.exit(1);
} 