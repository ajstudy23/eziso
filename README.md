# EZOISO - ISO 9001:2015 Management Platform

A comprehensive web-based platform for managing ISO 9001:2015 Quality Management Systems.

## Features

### Core Modules
- **Dashboard** (Section 0) - Overview of QMS health and metrics
- **Operations** (Section 8) - Complete order workflow management with 15-step production tracking
- **Support** (Section 7) - Training matrix and equipment calibration management
- **Planning** (Section 6) - Risk register and objectives tracking
- **Improvement** (Section 10) - Non-conformances, corrective actions, and action tracker

### Key Capabilities
✅ Multi-tenant architecture (supports multiple companies)
✅ Role-based access control (Admin, Quality Manager, Production Staff)
✅ Complete traceability from raw materials to finished products
✅ Automated workflow routing through production steps
✅ Calibration scheduling with status tracking
✅ Training matrix and competency management
✅ Risk-based planning with objectives
✅ NCR (Non-Conformance Report) management
✅ Centralized action tracker for all improvement activities

## Technology Stack

### Backend
- Node.js + Express
- SQLite database
- JWT authentication
- RESTful API

### Frontend
- React 18
- React Router for navigation
- Tailwind CSS for styling
- Axios for API calls
- Heroicons for icons

## Getting Started

### Prerequisites
- Node.js 20.x or higher
- npm 10.x or higher

### Installation

1. **Navigate to the project directory:**
   ```bash
   cd EZISO_App
   ```

2. **Start the backend server:**
   ```bash
   cd server
   node index.js
   ```

   The server will start on `http://localhost:3001`

   You should see:
   - ✅ Database initialized successfully
   - ✅ Sample data created successfully
   - 🚀 EZOISO Server running on http://localhost:3001

3. **In a new terminal, start the frontend:**
   ```bash
   cd client
   npm run dev
   ```

   The frontend will start on `http://localhost:5173`

4. **Open your browser and visit:**
   ```
   http://localhost:5173
   ```

### Demo Credentials

```
Email: admin@nca.com
Password: admin123
```

## Sample Data

The application comes pre-loaded with sample data from Northern Cast Acrylics:

### Users
- Christopher Marmion (Admin/Managing Director)
- Dan Farrow (Quality Manager)
- Kevin Lamborn (Production Manager)

### Workflows
- **Chromatography Production**: 16-step manufacturing process
  1. Material Receipt
  2. Casting Room Prep
  3. Sifting
  4. Weighing
  5. Mixing
  6. Casting (with inspection)
  7. Loading Autoclave
  8. Unloading Autoclave
  9. Visual Inspection
  10. Rough Machining (with inspection)
  11. Annealing
  12. Finish Machining (with inspection)
  13. Polishing
  14. Final Annealing
  15. Final Validation (with inspection)
  16. Pack & Dispatch

### Products
- Chromatography Column (Traceable workflow with validation pack)

### Equipment
- Vernier Caliper #1
- Micrometer #1
- Depth Gauge

## User Journeys

### Creating and Processing an Order

1. **Login** as admin@nca.com
2. Navigate to **Orders** page
3. Click **New Order**
4. Fill in order details:
   - Order Number: ORD-2025-001
   - Customer: Cytiva
   - Product: Chromatography Column
   - Quantity: 2
   - Set due date
5. Click **Create Order**
6. Click **View Details** on the new order
7. You'll see the 16-step workflow
8. Click **Complete This Step** on Step 1 (currently in progress)
9. Fill in any inspection data if required
10. Add notes
11. Click **Complete Step**
12. The workflow automatically moves to the next step
13. Continue through all steps to complete the order

### Managing Equipment Calibration

1. Navigate to **Calibration** page
2. View all equipment with calibration status
3. See due dates and overdue equipment highlighted
4. Equipment status is automatically calculated:
   - **Calibrated**: More than 30 days until due
   - **Due**: Within 30 days of due date
   - **Overdue**: Past due date

### Tracking Training

1. Navigate to **Training** page
2. View training matrix showing:
   - Which employees need which training
   - Completion status
   - Expiry dates
3. Filter by employee or training type

### Managing Risks

1. Navigate to **Risks** page
2. View all identified risks
3. See risk levels (Critical, High, Medium, Low)
4. Review mitigation strategies
5. Track risk owners and status

### Action Tracker

1. Navigate to **Actions** page
2. View all actions from:
   - Audit findings
   - Non-conformances
   - Management review
   - Observations for improvement
3. See assigned owners, due dates, and status
4. Track completion

## Application Structure

```
EZISO_App/
├── server/                 # Backend
│   ├── index.js           # Express server with all API routes
│   └── package.json
├── client/                # Frontend
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── contexts/     # React contexts (Auth)
│   │   ├── layouts/      # Layout components (Sidebar, Header)
│   │   ├── pages/        # Main pages
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Orders.jsx
│   │   │   ├── OrderDetail.jsx
│   │   │   ├── Calibration.jsx
│   │   │   ├── Training.jsx
│   │   │   ├── Actions.jsx
│   │   │   ├── Risks.jsx
│   │   │   └── NonConformances.jsx
│   │   ├── services/     # API client
│   │   ├── App.jsx       # Main app with routing
│   │   └── main.jsx      # Entry point
│   └── package.json
└── database/
    ├── schema.sql        # Database schema
    └── eziso.db          # SQLite database (created automatically)
```

## Database Schema

The application uses a comprehensive multi-tenant database with 40+ tables covering:

- **Companies & Users**: Multi-tenant support
- **Documents**: Version-controlled document management
- **Context** (Section 4): SWOT, PESTLE, Interested Parties
- **Leadership** (Section 5): Org structure, Quality Policy
- **Planning** (Section 6): Risks, Opportunities, Objectives
- **Support** (Section 7): Training, Calibration, Equipment
- **Operations** (Section 8): Workflows, Products, Orders, Suppliers, Materials
- **Performance** (Section 9): Audits, Management Reviews
- **Improvement** (Section 10): Non-conformances, Corrective Actions, Action Tracker

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Company & user registration

### Dashboard
- `GET /api/dashboard/stats` - Get overview statistics
- `GET /api/dashboard/recent-orders` - Get recent orders
- `GET /api/dashboard/notifications` - Get notifications

### Orders (Section 8)
- `GET /api/orders` - List all orders
- `GET /api/orders/:id` - Get order details with workflow steps
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id/step/:stepRecordId` - Complete workflow step

### Calibration (Section 7.1)
- `GET /api/equipment` - List all equipment
- `POST /api/equipment` - Add new equipment
- `GET /api/equipment/:id/calibrations` - Get calibration history
- `POST /api/calibrations` - Record calibration

### Training (Section 7.2)
- `GET /api/training/matrix` - Get training matrix
- `GET /api/training/records` - Get training records
- `POST /api/training/records` - Record training completion

### Risks (Section 6)
- `GET /api/risks` - List all risks
- `POST /api/risks` - Create new risk
- `GET /api/objectives` - List objectives linked to risks

### Non-Conformances (Section 10)
- `GET /api/non-conformances` - List all NCRs
- `POST /api/non-conformances` - Create NCR

### Actions (Section 10)
- `GET /api/actions` - List all actions
- `POST /api/actions` - Create action
- `PUT /api/actions/:id` - Update action status

## Multi-Tenant Architecture

EZOISO supports multiple companies with complete data isolation:

1. Each company has its own data space
2. Users belong to a single company
3. All data queries are scoped by `company_id`
4. Authentication tokens include company context
5. API automatically filters data by authenticated user's company

## Future Enhancements

- [ ] Document upload and storage
- [ ] PDF generation for certificates and validation packs
- [ ] Email notifications for calibrations due, training required, actions overdue
- [ ] Advanced analytics and dashboards
- [ ] Mobile app for shop floor
- [ ] Integration with external systems (ERP, MES)
- [ ] Customer portal for order tracking
- [ ] Audit trail and change history
- [ ] Advanced reporting and exports
- [ ] Industry-specific templates (Software, Services, Healthcare, etc.)

## Troubleshooting

### Port Already in Use
If port 3001 or 5173 is already in use:

**Backend:**
Edit `server/index.js` and change:
```javascript
const PORT = 3001;  // Change to 3002 or another port
```

**Frontend:**
Edit `client/vite.config.js` and add:
```javascript
export default {
  server: {
    port: 5174  // Change to another port
  }
}
```

Also update the API URL in `client/src/services/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:3002/api';  // Match your backend port
```

### Database Issues
If the database becomes corrupted:
1. Delete `database/eziso.db`
2. Restart the backend server
3. The database will be recreated with sample data

### Clear Browser Cache
If you see old data or login issues:
1. Open browser developer tools (F12)
2. Application → Clear Storage
3. Clear localStorage
4. Refresh the page

## License

This is a demonstration project for ISO 9001:2015 management.

## Support

For questions or issues, please refer to the documentation or raise an issue in the project repository.
