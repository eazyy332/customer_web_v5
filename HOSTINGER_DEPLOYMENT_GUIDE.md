# Hostinger Deployment Guide for Eazyy

## 🚀 Quick Deployment Steps

### 1. Build Your Project
```bash
# Install dependencies (if not already done)
npm install

# Build for production
npm run build
```

### 2. Upload to Hostinger

#### Option A: File Manager (Recommended)
1. **Login to Hostinger Control Panel**
2. **Go to File Manager**
3. **Navigate to `public_html` folder**
4. **Upload all contents from `dist` folder**

#### Option B: FTP/SFTP
1. **Use FTP client** (FileZilla, WinSCP)
2. **Connect to your Hostinger server**
3. **Upload contents of `dist` folder to `public_html`**

### 3. Configure Domain
1. **Point your domain** to Hostinger nameservers
2. **Set up SSL certificate** (free with Hostinger)
3. **Configure DNS records** if needed

## 📁 File Structure After Upload

Your `public_html` folder should contain:
```
public_html/
├── index.html
├── .htaccess
├── robots.txt
├── sitemap.xml
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── [other assets]
└── [other static files]
```

## ⚙️ Important Configuration

### 1. Environment Variables
Make sure these are set in your Hostinger environment:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_STRIPE_PUBLISHABLE_KEY`

### 2. Domain Configuration
- **Primary domain**: eazyy.app
- **SSL**: Enable free SSL certificate
- **Redirects**: Set up www to non-www redirect

### 3. Performance Optimization
The `.htaccess` file includes:
- ✅ **Gzip compression**
- ✅ **Browser caching**
- ✅ **Security headers**
- ✅ **React Router support**

## 🔧 Troubleshooting

### Common Issues & Solutions

#### 1. 404 Errors on Direct Routes
**Problem**: `/amsterdam-laundry` shows 404
**Solution**: The `.htaccess` file handles this automatically

#### 2. Assets Not Loading
**Problem**: CSS/JS files not found
**Solution**: Make sure all files from `dist` folder are uploaded

#### 3. Environment Variables Not Working
**Problem**: Supabase/Stripe not connecting
**Solution**: Check environment variables in Hostinger

#### 4. Slow Loading
**Problem**: Site loads slowly
**Solution**: 
- Enable Hostinger's caching
- Use CDN for images
- Optimize images

## 📊 Post-Deployment Checklist

### ✅ Technical Setup
- [ ] All files uploaded to `public_html`
- [ ] `.htaccess` file in place
- [ ] SSL certificate active
- [ ] Domain pointing correctly
- [ ] Environment variables set

### ✅ SEO Setup
- [ ] `robots.txt` accessible
- [ ] `sitemap.xml` accessible
- [ ] Google Analytics tracking
- [ ] Meta tags working
- [ ] Structured data valid

### ✅ Functionality Test
- [ ] Homepage loads
- [ ] Navigation works
- [ ] Amsterdam page accessible
- [ ] Contact forms work
- [ ] Stripe integration works
- [ ] Supabase connection works

### ✅ Performance Test
- [ ] Page load speed < 3 seconds
- [ ] Mobile responsive
- [ ] Images optimized
- [ ] No console errors

## 🎯 SEO Verification

### 1. Test Your URLs
- `https://eazyy.app/` - Homepage
- `https://eazyy.app/amsterdam-laundry` - Amsterdam page
- `https://eazyy.app/services` - Services page
- `https://eazyy.app/robots.txt` - Robots file
- `https://eazyy.app/sitemap.xml` - Sitemap

### 2. Google Search Console
1. **Add your property**: `https://eazyy.app`
2. **Verify ownership**
3. **Submit sitemap**: `https://eazyy.app/sitemap.xml`
4. **Monitor indexing**

### 3. Test SEO Elements
- [ ] Meta titles include "Amsterdam"
- [ ] Meta descriptions optimized
- [ ] Structured data valid
- [ ] Images have alt tags
- [ ] Internal linking works

## 🚀 Performance Optimization

### Hostinger-Specific Optimizations

#### 1. Enable Hostinger Caching
- **LiteSpeed Cache** (if available)
- **Browser caching** (already in .htaccess)
- **Gzip compression** (already in .htaccess)

#### 2. Image Optimization
- Use WebP format where possible
- Compress images before upload
- Use lazy loading (already implemented)

#### 3. CDN Setup
- Enable Hostinger's CDN
- Use Cloudflare (optional)

## 📞 Support

### If You Need Help

#### Hostinger Support
- **Live Chat**: Available 24/7
- **Knowledge Base**: Extensive documentation
- **Ticket System**: For complex issues

#### Common Issues
1. **Upload fails**: Check file permissions
2. **SSL issues**: Contact Hostinger support
3. **Domain issues**: Check DNS settings
4. **Performance**: Enable caching features

## 🎉 Success!

Once deployed, your site will be:
- ✅ **Fully optimized** for Amsterdam SEO
- ✅ **Fast loading** with compression
- ✅ **Secure** with SSL and headers
- ✅ **Mobile friendly** and responsive
- ✅ **SEO ready** with all meta tags

Your Amsterdam laundry service will be live and ready to rank for local searches! 