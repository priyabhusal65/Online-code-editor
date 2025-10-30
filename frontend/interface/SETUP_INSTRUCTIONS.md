# CodeBox - Online Code Editor Frontend

A React-based online code editor similar to CodePen, with JWT authentication and live preview.

## 🚀 Features

- **User Authentication**: Login and register with JWT tokens
- **Project Management**: Create, view, and delete code projects
- **Code Editor**: Three-panel editor for HTML, CSS, and JavaScript
- **Live Preview**: Real-time preview of your code
- **Auto-save**: Automatically saves changes after 2 seconds
- **Responsive Design**: Works on desktop and mobile devices

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- A running backend server (see backend API endpoints below)

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd codebox-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API URL**
   
   Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and set your backend URL:
   ```env
   VITE_API_URL=http://localhost:3000/api
   ```
   
   Or update `src/utils/api.ts` directly:
   ```javascript
   const API_BASE_URL = 'http://your-backend-url.com/api';
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   
   The app will be available at `http://localhost:8080`

## 🔧 Backend API Requirements

Your backend must provide the following endpoints:

### Authentication
- `POST /api/register` - Register new user
  - Body: `{ username, email, password }`
  - Response: `{ token }`

- `POST /api/login` - Login user
  - Body: `{ email, password }`
  - Response: `{ token }`

### Projects
- `GET /api/projects` - Get all user projects
  - Headers: `Authorization: Bearer <token>`
  - Response: `{ projects: [{ id, title, createdAt }] }`

- `POST /api/projects` - Create new project
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ title }`
  - Response: `{ project: { id, title, createdAt } }`

- `DELETE /api/projects/:id` - Delete project
  - Headers: `Authorization: Bearer <token>`
  - Response: `{ message }`

### Files
- `GET /api/files/:projectId` - Get project files
  - Headers: `Authorization: Bearer <token>`
  - Response: `{ files: [{ id, type, content }] }`

- `PUT /api/files/:id` - Update file
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ content }`
  - Response: `{ file: { id, type, content } }`

- `POST /api/files/:projectId` - Reset files to default
  - Headers: `Authorization: Bearer <token>`
  - Response: `{ files: [{ id, type, content }] }`

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # shadcn/ui components
│   ├── CodePanel.tsx   # Code editor panel
│   ├── Navbar.tsx      # Navigation bar
│   └── Preview.tsx     # Live preview iframe
├── pages/              # Page components
│   ├── Login.tsx       # Login page
│   ├── Register.tsx    # Registration page
│   ├── Dashboard.tsx   # Projects dashboard
│   └── Editor.tsx      # Code editor page
├── utils/              # Utility functions
│   ├── api.ts          # API request helpers
│   └── auth.ts         # Authentication utilities
├── App.tsx             # Main app component with routing
└── main.tsx            # Entry point
```

## 🎨 Customization

### Styling
The app uses Tailwind CSS with a dark theme optimized for code editing. To customize:

1. **Colors**: Edit `src/index.css` (CSS variables)
2. **Theme**: Modify `tailwind.config.ts`
3. **Components**: Customize shadcn/ui components in `src/components/ui/`

### API Integration
All API calls go through `src/utils/api.ts`. This file:
- Handles JWT token storage
- Adds Authorization headers automatically
- Provides typed API functions
- Centralizes error handling

## 🔐 Security Notes

- JWT tokens are stored in localStorage
- All protected routes require authentication
- Token is sent in `Authorization: Bearer <token>` header
- Users are redirected to login if not authenticated

## 🚀 Building for Production

```bash
npm run build
```

The production build will be in the `dist/` directory.

## 📝 Environment Variables

Create a `.env` file with:

```env
VITE_API_URL=http://your-backend-url.com/api
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - feel free to use this project however you'd like!

## 💡 Tips

- The editor auto-saves after 2 seconds of inactivity
- Use the "Reset to Default" button to restore default files
- Check browser console for API errors
- Make sure CORS is enabled on your backend
- JWT tokens are decoded client-side for display only - backend must validate

## 🐛 Troubleshooting

**Login not working?**
- Check if backend URL is correct in `.env`
- Verify backend is running
- Check browser console for CORS errors

**Changes not saving?**
- Check network tab for API calls
- Verify JWT token is being sent
- Check backend logs for errors

**Preview not updating?**
- Click the "Refresh" button
- Check for JavaScript errors in console
- Verify file content is being fetched

## 📞 Support

For issues or questions, please open an issue on GitHub.
