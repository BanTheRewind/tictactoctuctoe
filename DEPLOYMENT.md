# Deployment Guide for S3 + CloudFront

Your static site is ready to deploy! All files are in the `dist/` directory.

## Files to Upload

```
dist/
├── index.html
└── assets/
    ├── index-DSdpv9_x.css
    └── index-E6sTvu7V.js
```

## Option 1: AWS Console (Manual Upload)

### Step 1: Create S3 Bucket

1. Go to AWS S3 Console
2. Click "Create bucket"
3. Choose a unique bucket name (e.g., `tic-tac-toc-tuc-toe`)
4. Select your preferred region
5. **Uncheck** "Block all public access" (required for website hosting)
6. Acknowledge the warning about public access
7. Click "Create bucket"

### Step 2: Upload Files

1. Open your bucket
2. Click "Upload"
3. Drag all files from the `dist/` folder (maintain the folder structure)
4. Click "Upload"

### Step 3: Configure Static Website Hosting

1. In your bucket, go to the "Properties" tab
2. Scroll to "Static website hosting"
3. Click "Edit"
4. Select "Enable"
5. Index document: `index.html`
6. Error document: `index.html`
7. Click "Save changes"
8. Note the **Bucket website endpoint** URL

### Step 4: Set Bucket Policy

1. Go to the "Permissions" tab
2. Scroll to "Bucket policy"
3. Click "Edit"
4. Paste this policy (replace `YOUR-BUCKET-NAME`):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME/*"
    }
  ]
}
```

5. Click "Save changes"

Your site is now live at the S3 website endpoint!

### Step 5: (Optional) Add CloudFront CDN

1. Go to CloudFront Console
2. Click "Create Distribution"
3. Origin domain: Select your S3 bucket (use the website endpoint, not the bucket itself)
4. Origin path: leave blank
5. Viewer protocol policy: "Redirect HTTP to HTTPS"
6. Cache policy: "CachingOptimized"
7. Default root object: `index.html`
8. Click "Create Distribution"
9. Wait 5-15 minutes for deployment
10. Your site will be available at the CloudFront domain (e.g., `d123456.cloudfront.net`)

### Step 6: (Optional) Custom Domain

If you want to use your own domain:

1. In CloudFront distribution settings, add your domain to "Alternate domain names (CNAMEs)"
2. Request an SSL certificate in AWS Certificate Manager (ACM) for your domain
3. Select the certificate in CloudFront settings
4. In your DNS provider (Route 53, etc.), create a CNAME record pointing to your CloudFront domain

## Option 2: AWS CLI (Automated Upload)

If you have AWS CLI installed and configured:

```bash
# Create bucket (replace with your bucket name and region)
aws s3 mb s3://tic-tac-toc-tuc-toe --region us-east-1

# Upload files
aws s3 sync dist/ s3://tic-tac-toc-tuc-toe --delete

# Enable website hosting
aws s3 website s3://tic-tac-toc-tuc-toe --index-document index.html --error-document index.html

# Set bucket policy (create a file named policy.json with the policy above, then run:)
aws s3api put-bucket-policy --bucket tic-tac-toc-tuc-toe --policy file://policy.json

# Make bucket public
aws s3api put-public-access-block --bucket tic-tac-toc-tuc-toe \
  --public-access-block-configuration \
  "BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false"
```

## Recommended CloudFront Settings

For optimal performance:

- **Cache Policy**: CachingOptimized
- **Compress Objects**: Yes (automatically compresses files)
- **Price Class**: Use all edge locations (or choose based on your audience)
- **HTTP Versions**: HTTP/2 and HTTP/3 enabled
- **SSL Certificate**: CloudFront default or custom ACM certificate

## Cache Invalidation

When you update your site:

1. Build: `npm run build`
2. Upload new files to S3
3. If using CloudFront, create an invalidation:

```bash
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
```

Or in the console: CloudFront → Your distribution → Invalidations tab → Create invalidation

## Content-Type Headers

The files should have these MIME types (Vite sets these automatically):
- `index.html`: `text/html`
- `.js` files: `application/javascript`
- `.css` files: `text/css`

## Costs

- **S3**: ~$0.023/GB storage + $0.09/GB transfer (first GB free)
- **CloudFront**: 1 TB/month free for 12 months (new accounts), then ~$0.085/GB
- **Estimated monthly cost**: < $1 for typical traffic

Your game is lightweight (~88KB total), so costs should be minimal!
