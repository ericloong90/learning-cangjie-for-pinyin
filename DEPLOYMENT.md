# Deployment Guide

This document describes the AWS deployment architecture and procedures for the Learning Cangjie PWA.

## Live URL

**https://learning-cangjie.keepquietandprompt.com**

## Architecture Overview

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Route 53      │────▶│   CloudFront    │────▶│   S3 Bucket     │
│   DNS Alias     │     │   Distribution  │     │   Static Host   │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

- **Static Site**: Next.js with `output: 'export'` generates static HTML/JS/CSS
- **Storage**: S3 bucket (private, accessed via CloudFront OAC)
- **CDN**: CloudFront distribution with HTTPS
- **DNS**: Route53 alias record pointing to CloudFront

## AWS Resources

| Resource | Identifier | Region |
|----------|------------|--------|
| S3 Bucket | `learning-cangjie.keepquietandprompt.com` | ap-southeast-1 |
| CloudFront Distribution | `E3QJUQ18R7NK1Y` | Global |
| CloudFront Domain | `d3gpblzivmj5d8.cloudfront.net` | - |
| ACM Certificate | `7f00b41e-9253-4cf1-9c7d-9f9059ce51d3` | us-east-1 |
| Origin Access Control | `E39NFF4R6DXHKO` | - |
| Route53 Hosted Zone | `Z064222928KTK3KGKCBGK` | - |

## AWS Profile

All commands use the `sgcc-eric-admin` AWS profile (Account: 844010254361).

## Deployment Steps

### Prerequisites

1. AWS CLI configured with `sgcc-eric-admin` profile
2. Node.js installed
3. SSO session active: `aws sso login --profile sgcc-eric-admin`

### Deploy Updates

```bash
# 1. Build the static site
npm run build

# 2. Sync to S3
aws s3 sync out/ s3://learning-cangjie.keepquietandprompt.com/ \
  --profile sgcc-eric-admin \
  --delete

# 3. Invalidate CloudFront cache (optional, for immediate updates)
aws cloudfront create-invalidation \
  --profile sgcc-eric-admin \
  --distribution-id E3QJUQ18R7NK1Y \
  --paths "/*"
```

### Quick Deploy Script

You can add this to `package.json` scripts:

```json
{
  "scripts": {
    "deploy": "npm run build && aws s3 sync out/ s3://learning-cangjie.keepquietandprompt.com/ --profile sgcc-eric-admin --delete"
  }
}
```

## CloudFront Configuration

The distribution is configured for minimal cost (single user):

- **Price Class**: `PriceClass_100` (US, Canada, Europe only)
- **HTTP Version**: HTTP/2
- **Viewer Protocol**: Redirect HTTP to HTTPS
- **SSL/TLS**: TLSv1.2_2021 minimum
- **Compression**: Enabled (Gzip/Brotli)
- **Cache Policy**: Managed-CachingOptimized (`658327ea-f89d-4fab-a63d-7e88639e58f6`)

### Custom Error Pages

- 404 errors → `/404.html`

## S3 Bucket Configuration

- **Access**: Private (no public access)
- **Origin Access**: CloudFront OAC only
- **Region**: ap-southeast-1 (Singapore)

### Bucket Policy

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "AllowCloudFrontServicePrincipal",
    "Effect": "Allow",
    "Principal": {
      "Service": "cloudfront.amazonaws.com"
    },
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::learning-cangjie.keepquietandprompt.com/*",
    "Condition": {
      "StringEquals": {
        "AWS:SourceArn": "arn:aws:cloudfront::844010254361:distribution/E3QJUQ18R7NK1Y"
      }
    }
  }]
}
```

## SSL Certificate

- **Domain**: `learning-cangjie.keepquietandprompt.com`
- **Type**: Amazon-issued (ACM)
- **Region**: us-east-1 (required for CloudFront)
- **Validation**: DNS (CNAME record in Route53)

## Troubleshooting

### SSO Token Expired

```bash
aws sso login --profile sgcc-eric-admin
```

### Changes Not Reflecting

Create a CloudFront invalidation:

```bash
aws cloudfront create-invalidation \
  --profile sgcc-eric-admin \
  --distribution-id E3QJUQ18R7NK1Y \
  --paths "/*"
```

### Check CloudFront Status

```bash
aws cloudfront get-distribution \
  --profile sgcc-eric-admin \
  --id E3QJUQ18R7NK1Y \
  --query 'Distribution.Status'
```

## Cost Optimization

This deployment uses minimal settings for low-traffic/single-user scenarios:

1. **PriceClass_100**: Cheapest option, covers US/Canada/Europe edge locations
2. **S3 Standard**: Could move to S3 Infrequent Access if rarely updated
3. **No WAF/Shield**: Not needed for personal use
4. **No logging**: CloudFront/S3 access logs disabled

## Initial Setup (Reference)

The following commands were used for initial deployment:

```bash
# Create S3 bucket
aws s3 mb s3://learning-cangjie.keepquietandprompt.com \
  --profile sgcc-eric-admin \
  --region ap-southeast-1

# Request ACM certificate (must be in us-east-1 for CloudFront)
aws acm request-certificate \
  --profile sgcc-eric-admin \
  --region us-east-1 \
  --domain-name learning-cangjie.keepquietandprompt.com \
  --validation-method DNS

# Create Origin Access Control
aws cloudfront create-origin-access-control \
  --profile sgcc-eric-admin \
  --origin-access-control-config '{
    "Name": "learning-cangjie-oac",
    "SigningProtocol": "sigv4",
    "SigningBehavior": "always",
    "OriginAccessControlOriginType": "s3"
  }'

# Create CloudFront distribution (see full config in AWS Console)
# Add Route53 alias record pointing to CloudFront
```
