# Job Openings Management System

## Overview
Complete admin system for managing job opening posts with rich text editor, image support, and automated status management.

## Features Implemented

### 1. Database Model (`models/JobOpening.ts`)
- **Fields**:
  - Basic: title, company, location, jobType, salary
  - Content: content (rich text/markdown), excerpt, featuredImage, companyLogo
  - Metadata: tags, status, deadline, daysUntilDeadline
  - Application: applyUrl, contactEmail, requirements[], benefits[]
  - Analytics: views, applications
  - Admin: createdBy, publishedAt

- **Status Types**:
  - `draft` - Not published yet
  - `active` - Currently accepting applications
  - `closing-soon` - Deadline within 7 days
  - `expired` - Past deadline

- **Auto-Status Updates**:
  - Automatically calculates days until deadline
  - Auto-expires when deadline passes
  - Auto-marks "closing-soon" when < 7 days remain

### 2. API Endpoints

#### GET `/api/job-openings`
- Fetch all job openings with filters
- Query params: status, company, jobType, limit, page
- Returns paginated results
- Public endpoint (shows only active/closing-soon by default)

#### POST `/api/job-openings`
- Create new job opening (Admin only)
- Validates required fields
- Auto-sets publishedAt if status is 'active'

#### GET `/api/job-openings/[id]`
- Fetch single job opening
- Increments view count automatically

#### PUT `/api/job-openings/[id]`
- Update job opening (Admin only)
- Updates publishedAt when status changes to active

#### DELETE `/api/job-openings/[id]`
- Delete job opening (Admin only)

### 3. Rich Text Editor (`JobOpeningEditor.tsx`)

**Features**:
- Full markdown support
- Toolbar with formatting buttons:
  - Bold (**text**)
  - Italic (*text*)
  - Links ([text](url))
  - Images (![alt](url))
  - Lists (- item)
  - Headings (## Heading)
- Live preview mode
- Image URL insertion
- Character counter for excerpt (300 max)

**Form Fields**:
- Job title, company, location
- Job type (Full-time, Part-time, Contract, Internship, Remote)
- Salary range
- Status (draft, active, closing-soon, expired)
- Deadline date
- Apply URL
- Featured image & company logo URLs
- Tags (add/remove)
- Requirements list (add/remove)
- Benefits list (add/remove)
- Rich text content editor

**Validation**:
- Required fields marked with *
- URL validation for links
- Date validation for deadline
- Character limit on excerpt

### 4. Admin Panel Integration

Add to `AdminPanel.tsx`:

```typescript
import JobOpeningEditor from './JobOpeningEditor'

// Add state
const [showJobEditor, setShowJobEditor] = useState(false)
const [editingJob, setEditingJob] = useState(null)
const [jobOpenings, setJobOpenings] = useState([])

// Add tab
<button onClick={() => setActiveTab('job-openings')}>
  Job Openings
</button>

// Add content section
{activeTab === 'job-openings' && (
  <JobOpeningsManagement />
)}
```

### 5. Display in News & Jobs Tab

Update `NewsJobs.tsx` to fetch and display job openings:

```typescript
const [jobOpenings, setJobOpenings] = useState([])

useEffect(() => {
  fetch('/api/job-openings?status=active&status=closing-soon')
    .then(res => res.json())
    .then(data => setJobOpenings(data.data))
}, [])
```

## Usage Guide

### Creating a Job Opening

1. **Go to Admin Panel** → Job Openings tab
2. **Click "Create New Job Opening"**
3. **Fill in required fields**:
   - Job title
   - Company name
   - Location
   - Job type
   - Short description (excerpt)
   - Full description (markdown editor)
4. **Add optional details**:
   - Salary range
   - Featured image URL
   - Company logo URL
   - Application URL
   - Deadline date
   - Tags
   - Requirements
   - Benefits
5. **Set status**:
   - Draft: Save without publishing
   - Active: Publish immediately
   - Closing Soon: Manual override
   - Expired: Manual override
6. **Click "Create Job Opening"**

### Editing a Job Opening

1. Find job in admin list
2. Click "Edit" button
3. Modify any fields
4. Click "Update Job Opening"

### Status Management

**Automatic**:
- When deadline is set, system auto-calculates days remaining
- Auto-expires when deadline passes
- Auto-marks "closing-soon" when < 7 days

**Manual**:
- Admin can override status anytime
- Change from draft → active to publish
- Change to expired to close early

### Markdown Formatting

**Bold**: `**text**` → **text**
**Italic**: `*text*` → *text*
**Link**: `[text](url)` → [text](url)
**Image**: `![alt](url)` → ![alt](url)
**List**: 
```
- Item 1
- Item 2
```
**Heading**: `## Heading` → ## Heading

### Image Insertion

1. Upload image to hosting service (Imgur, Cloudinary, etc.)
2. Copy image URL
3. In editor:
   - For featured image: Paste in "Featured Image URL" field
   - For inline images: Click image button or use `![alt](url)`

## Database Schema

```typescript
{
  title: String (required)
  company: String (required)
  companyLogo: String (optional)
  content: String (required, markdown/HTML)
  excerpt: String (required, max 300 chars)
  featuredImage: String (optional)
  location: String (required)
  jobType: Enum (required)
  salary: String (optional)
  tags: [String]
  status: Enum (default: 'draft')
  deadline: Date (optional)
  daysUntilDeadline: Number (auto-calculated)
  applyUrl: String (optional)
  contactEmail: String (optional)
  requirements: [String]
  benefits: [String]
  createdBy: String (required)
  publishedAt: Date (auto-set)
  views: Number (default: 0)
  applications: Number (default: 0)
  createdAt: Date (auto)
  updatedAt: Date (auto)
}
```

## Next Steps

1. **Add to AdminPanel**: Integrate JobOpeningEditor component
2. **Update NewsJobs**: Display job openings from database
3. **Add Analytics**: Track views and applications
4. **Add Search**: Filter by company, location, tags
5. **Add Notifications**: Alert users of new job openings
6. **Add Email**: Send job alerts to subscribers

## Security Notes

- All create/update/delete operations should verify admin status
- Validate all URLs to prevent XSS
- Sanitize markdown content before rendering
- Rate limit API endpoints
- Add authentication middleware

## Future Enhancements

- File upload for images (instead of URLs)
- WYSIWYG editor (instead of markdown)
- Bulk operations (publish multiple, delete multiple)
- Job opening templates
- Duplicate job opening feature
- Export to PDF
- Social media sharing
- Email notifications to applicants
- Application tracking system
