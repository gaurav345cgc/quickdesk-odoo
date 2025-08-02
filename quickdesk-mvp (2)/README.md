# QuickDesk Firebase Backend

A complete Firebase backend MVP for a helpdesk system with authentication, ticketing, comments, file uploads, and email notifications.

## 🚀 Features

### 🔐 Authentication & Authorization
- Email/password authentication via Firebase Auth
- Role-based access control (user, agent, admin)
- Custom claims for role management
- Secure middleware for API protection

### 🎫 Ticketing System
- Create, read, update tickets
- Status management (open → in-progress → resolved → closed)
- Category-based organization
- File attachments support
- Ticket assignment to agents

### 💬 Comments & Communication
- Threaded comments on tickets
- Real-time updates
- Role-based comment permissions

### 📂 File Management
- Secure file uploads to Firebase Storage
- Signed URLs for upload/download
- File type validation and size limits
- Access control based on ownership

### 📧 Email Notifications
- Ticket creation notifications
- Status change alerts
- New comment notifications
- SendGrid integration

### 👥 User Management
- User profile management
- Role assignment (admin only)
- User activation/deactivation

## 🛠 Setup Instructions

### 1. Prerequisites
\`\`\`bash
npm install -g firebase-tools
firebase login
\`\`\`

### 2. Initialize Firebase Project
\`\`\`bash
firebase init
# Select: Functions, Firestore, Storage, Authentication
\`\`\`

### 3. Install Dependencies
\`\`\`bash
cd functions
npm install
\`\`\`

### 4. Configure Environment Variables
\`\`\`bash
# Set SendGrid API key
firebase functions:config:set sendgrid.api_key="your_sendgrid_api_key"

# Copy environment example
cp .env.example .env
# Edit .env with your configuration
\`\`\`

### 5. Deploy Security Rules
\`\`\`bash
firebase deploy --only firestore:rules,storage:rules
\`\`\`

### 6. Deploy Functions
\`\`\`bash
cd functions
npm run build
firebase deploy --only functions
\`\`\`

### 7. Seed Initial Data
\`\`\`bash
cd functions/src/scripts
npx ts-node seed.ts
\`\`\`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `GET /api/auth/profile` - Get user profile
- `PATCH /api/auth/profile` - Update user profile

### Tickets
- `POST /api/tickets` - Create ticket
- `GET /api/tickets/my` - Get user's tickets
- `GET /api/tickets` - Get all tickets (agents/admins)
- `GET /api/tickets/:id` - Get ticket details
- `PATCH /api/tickets/:id/status` - Update ticket status
- `PATCH /api/tickets/:id/assign` - Assign ticket

### Comments
- `POST /api/comments/:ticketId` - Add comment
- `GET /api/comments/:ticketId` - Get ticket comments

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (admin)
- `PATCH /api/categories/:id` - Update category (admin)
- `DELETE /api/categories/:id` - Delete category (admin)

### Users
- `GET /api/users` - Get all users (admin)
- `GET /api/users/:id` - Get user by ID (admin)
- `PATCH /api/users/:id/role` - Update user role (admin)
- `PATCH /api/users/:id/deactivate` - Deactivate user (admin)

### File Upload
- `POST /api/upload/signed-url` - Get signed upload URL
- `GET /api/upload/download/:filePath` - Get signed download URL

## 🔒 Security Rules

### Firestore Rules
- Users can only access their own data
- Agents/admins have broader access
- Role-based permissions enforced
- No direct database writes from client

### Storage Rules
- Users can only upload to their own folders
- File type and size validation
- Secure download URLs

## 🧪 Testing

### Local Development
\`\`\`bash
# Start emulators
firebase emulators:start

# Test endpoints
curl -X POST http://localhost:5001/your-project/us-central1/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'
\`\`\`

### Production Testing
\`\`\`bash
# Deploy to staging
firebase use staging
firebase deploy

# Run integration tests
npm run test
\`\`\`

## 📊 Monitoring & Logging

### Cloud Logging
- All API requests logged
- Error tracking and alerting
- Performance monitoring

### Analytics
- User activity tracking
- Ticket resolution metrics
- System performance data

## 🔧 Configuration

### Environment Variables
\`\`\`bash
# SendGrid
SENDGRID_API_KEY=your_api_key

# Firebase (auto-configured)
FIREBASE_CONFIG=auto
GCLOUD_PROJECT=your_project_id
\`\`\`

### Firebase Functions Config
\`\`\`bash
firebase functions:config:set sendgrid.api_key="your_key"
firebase functions:config:set app.domain="yourdomain.com"
\`\`\`

## 🚀 Deployment

### Staging
\`\`\`bash
firebase use staging
firebase deploy
\`\`\`

### Production
\`\`\`bash
firebase use production
firebase deploy --only functions,firestore:rules,storage:rules
\`\`\`

## 📈 Scaling Considerations

### Performance
- Firestore indexes optimized for queries
- Pagination implemented for large datasets
- Caching strategies for frequently accessed data

### Security
- Rate limiting on sensitive endpoints
- Input validation and sanitization
- Audit logging for admin actions

### Monitoring
- Cloud Monitoring integration
- Error reporting and alerting
- Performance tracking

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Add tests for new functionality
4. Submit pull request

## 📄 License

MIT License - see LICENSE file for details
