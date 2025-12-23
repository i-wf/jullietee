# YouTube & Cloudflare Stream Integration Guide

## Overview
This guide explains how teachers can integrate YouTube videos (including private/unlisted) or use Cloudflare Stream for hosting videos in the platform.

## Option 1: YouTube Integration

### Public YouTube Videos
1. Upload your video to YouTube as normal
2. Copy the video URL (e.g., `https://www.youtube.com/watch?v=VIDEO_ID`)
3. Paste the URL in the lesson video field
4. The platform automatically converts it to an embed player

### Private YouTube Videos **WITHOUT** Showing on Website
⚠️ **Not Possible**: YouTube private videos cannot be embedded or accessed outside of YouTube, even on the platform. They can only be viewed by specific invited users on YouTube.com.

### **Unlisted** YouTube Videos (Recommended for Teachers)
✅ **Best Option**: Use "Unlisted" instead of "Private"

**How to make a video Unlisted:**
1. Go to YouTube Studio
2. Select your video
3. Click "Visibility"
4. Select "Unlisted"
5. Click "Save"

**Benefits of Unlisted:**
- Video won't appear in search results or your channel
- Only people with the link can watch
- Can be embedded in our platform
- Students can access it through the platform only
- You control who gets the course access

**How to use:**
1. Set video to "Unlisted" on YouTube
2. Copy the video URL
3. Paste in lesson video field on our platform
4. Only subscribed students can access the lesson

## Option 2: Cloudflare Stream (Premium Feature)

### What is Cloudflare Stream?
Cloudflare Stream is a professional video hosting service that provides:
- Ultra-fast global delivery
- Automatic quality adaptation
- No public access (videos only accessible through our platform)
- Professional player with analytics
- Secure video storage

### How to Upload to Cloudflare Stream

**For Teachers:**
1. Go to create/edit lesson page
2. Click "Upload Video" button
3. Select your video file (MP4, MOV, etc.)
4. Wait for upload to complete (may take a few minutes for large files)
5. Video is automatically converted and optimized
6. Students see a professional player with your video

**Supported Formats:**
- MP4, MOV, AVI, MKV, WebM
- Maximum file size: 5GB per video
- Recommended: 1080p or 720p resolution

### Benefits for Teachers:
- **Privacy**: Videos never appear publicly
- **Speed**: Ultra-fast streaming worldwide
- **Quality**: Automatic quality selection based on student's internet
- **Analytics**: See how many students watched
- **Security**: Download prevention built-in
- **No YouTube Ads**: Students never see ads

### Storage Limits:
- **Basic Teachers**: 10GB total storage (approximately 50-100 videos)
- **Premium Teachers**: Unlimited storage

## Option 3: Direct MP4 Links (Any Cloud Storage)

### Using External Cloud Storage
You can upload videos to any cloud storage and paste the direct link:

**Supported Services:**
- Google Drive (make link public)
- Dropbox (use direct link)
- OneDrive (share link)
- Any CDN or file host

**How to use:**
1. Upload video to your preferred cloud storage
2. Get the direct video file URL (must end in .mp4, .webm, or .ogg)
3. Paste the URL in the lesson video field

**Google Drive Instructions:**
1. Upload video to Google Drive
2. Right-click → Share → Change to "Anyone with the link"
3. Copy the share link
4. Convert it to direct link format:
   - From: `https://drive.google.com/file/d/FILE_ID/view?usp=sharing`
   - To: `https://drive.google.com/uc?export=download&id=FILE_ID`
5. Paste in lesson video field

## Comparison Table

| Feature | YouTube Public | YouTube Unlisted | Cloudflare Stream | External MP4 |
|---------|---------------|------------------|-------------------|--------------|
| Privacy | ❌ Public | ✅ Hidden | ✅ Private | ⚠️ Depends |
| Platform Integration | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes |
| Download Prevention | ❌ Easy to download | ❌ Easy to download | ✅ Protected | ❌ Downloadable |
| Quality Adaptation | ✅ Auto | ✅ Auto | ✅ Auto | ❌ Fixed |
| Ads | ⚠️ YouTube ads | ⚠️ YouTube ads | ✅ No ads | ✅ No ads |
| Storage Cost | ✅ Free | ✅ Free | ⚠️ Included in premium | 💰 External service |
| Upload Speed | ⚠️ YouTube upload | ⚠️ YouTube upload | ✅ Fast | ⚠️ Varies |
| Best For | Public courses | Semi-private courses | Premium paid courses | Simple use cases |

## Recommendations by Use Case

### Free/Public Courses
→ **Use YouTube Public**
- Easy for students to share
- No storage concerns
- Fast and reliable

### Paid Online Courses
→ **Use YouTube Unlisted** or **Cloudflare Stream**
- YouTube Unlisted: Free, simple, reasonably private
- Cloudflare Stream: Maximum privacy and professional experience

### High-Value Premium Content
→ **Use Cloudflare Stream**
- Best protection against unauthorized sharing
- Professional appearance
- Fast global delivery
- No ads or distractions

### Quick Simple Lessons
→ **Use YouTube Unlisted**
- Fastest to set up
- No storage management
- Works reliably

## Frequently Asked Questions

**Q: Can students download videos?**
- YouTube: Yes, using browser extensions
- Cloudflare Stream: No, protected
- External MP4: Yes, easily downloadable

**Q: How much does Cloudflare Stream cost?**
- Included free for basic teachers (10GB limit)
- Unlimited for premium teachers

**Q: What happens if I exceed storage limit?**
- System will prevent new uploads
- Upgrade to premium for unlimited storage
- Or use YouTube (unlimited free storage)

**Q: Can I use both YouTube and Cloudflare?**
- Yes! Use YouTube for some lessons and Cloudflare for others
- Mix and match based on lesson importance

**Q: How do I delete videos from Cloudflare?**
- Contact admin/owner
- Videos are automatically removed when lesson is deleted

**Q: Are YouTube playlists supported?**
- No, only individual video URLs
- Create separate lessons for each video

## Technical Notes

The platform automatically detects the video source:
1. If URL contains `youtube.com` or `youtu.be` → Uses YouTube player
2. If URL contains `cloudflarestream.com` or `customer-` → Uses Cloudflare player
3. If URL ends with `.mp4`, `.webm`, `.ogg` → Uses HTML5 player
4. Otherwise → Shows error

All video types work seamlessly with:
- Lesson notes and attachments
- AI-generated summaries
- Flashcards
- Student progress tracking
- Comments and ratings
