# Tractor Fleet Management System

A production-ready web application for managing tractor fleets, tracking usage, monitoring fuel efficiency, and generating maintenance alerts using a rule-based health prediction system.

## Features

### 1. Tractor Management
- Add, edit, and delete tractors
- Track tractor details (name, model, purchase date, service dates)
- View individual tractor performance

### 2. Usage Tracking
- Log daily usage (hours, fuel consumption)
- Track operator assignments
- Calculate fuel efficiency
- View usage history and trends

### 3. Health Monitoring (Rule-Based)
- Automatic health score calculation (0-100)
- Status indicators: Healthy (>70), Warning (40-70), Critical (<40)
- Health rules:
  - Usage Hours > 100: -30 points
  - Usage Hours > 200: Additional -20 points
  - Fuel < 10L per session: -20 points
  - Days since service > 30: -30 points

### 4. Dashboard
- KPI cards (total tractors, avg health, alerts)
- Usage over time charts
- Fuel consumption trends
- Tractor performance comparison
- Fleet health distribution

### 5. Maintenance Alerts
- Real-time maintenance alerts
- Priority-based alert display
- Actionable recommendations

## Tech Stack

- **Frontend**: React.js, Tailwind CSS, Recharts
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **API Communication**: Axios

## Project Structure

```
mahindra/
├── server/                 # Backend
│   ├── config/
│   │   └── db.js          # Database configuration
│   ├── controllers/
│   │   ├── tractorController.js
│   │   ├── usageController.js
│   │   └── healthController.js
│   ├── models/
│   │   ├── Tractor.js
│   │   └── Usage.js
│   ├── routes/
│   │   ├── tractorRoutes.js
│   │   ├── usageRoutes.js
│   │   └── healthRoutes.js
│   ├── utils/
│   │   └── healthCalculator.js
│   ├── server.js
│   ├── seed.js            # Sample data seeder
│   └── package.json
│
└── client/                 # Frontend
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Sidebar.jsx
    │   │   ├── Header.jsx
    │   │   ├── KPICard.jsx
    │   │   ├── HealthBadge.jsx
    │   │   ├── TractorCard.jsx
    │   │   ├── AlertCard.jsx
    │   │   ├── Charts.jsx
    │   │   ├── Modal.jsx
    │   │   └── LoadingSpinner.jsx
    │   ├── pages/
    │   │   ├── Dashboard.jsx
    │   │   ├── TractorList.jsx
    │   │   ├── TractorForm.jsx
    │   │   ├── TractorDetail.jsx
    │   │   ├── UsageLogs.jsx
    │   │   ├── UsageForm.jsx
    │   │   ├── Alerts.jsx
    │   │   └── HealthCheck.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    ├── tailwind.config.js
    ├── postcss.config.js
    └── package.json
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (running locally or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (or modify existing):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/tractor_fleet
NODE_ENV=development
```

4. Seed the database with sample data:
```bash
npm run seed
```

5. Start the backend server:
```bash
# Development mode (with hot reload)
npm run dev

# Production mode
npm start
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Tractor APIs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/tractors | Get all tractors |
| GET | /api/tractors/:id | Get tractor by ID |
| POST | /api/tractors | Add new tractor |
| PUT | /api/tractors/:id | Update tractor |
| DELETE | /api/tractors/:id | Delete tractor |
| GET | /api/tractors/stats/dashboard | Get dashboard statistics |

### Usage APIs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/usage | Get all usage logs |
| GET | /api/usage/:tractorId | Get usage by tractor |
| POST | /api/usage | Add usage log |
| DELETE | /api/usage/log/:id | Delete usage log |
| GET | /api/usage/stats/trends | Get usage trends |

### Health APIs
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/health | Calculate health score |
| GET | /api/health/overview | Get health overview |
| GET | /api/health/alerts | Get maintenance alerts |
| GET | /api/health/tractor/:id | Get specific tractor health |

## Health Calculation Example

**Request:**
```json
POST /api/health
{
  "usageHours": 120,
  "fuel": 15,
  "lastServiceDays": 40
}
```

**Response:**
```json
{
  "success": true,
  "healthScore": 40,
  "status": "Warning",
  "deductions": [
    {
      "rule": "High Usage Hours",
      "penalty": 30,
      "reason": "Usage hours (120) exceeds threshold (100)"
    },
    {
      "rule": "Overdue Service",
      "penalty": 30,
      "reason": "Days since last service (40) exceeds threshold (30)"
    }
  ],
  "recommendations": [
    {
      "priority": "High",
      "action": "Schedule maintenance check",
      "description": "High usage detected. Consider scheduling a comprehensive maintenance check."
    },
    {
      "priority": "Critical",
      "action": "Service immediately",
      "description": "Tractor is 40 days overdue for service. Schedule service immediately."
    }
  ]
}
```

## Sample Tractor Models (Mahindra Swaraj)

- Swaraj 724 XM
- Swaraj 735 XT
- Swaraj 744 FE
- Swaraj 855 FE
- Swaraj 963 FE
- Swaraj 969 FE

## Screenshots

The application includes:
- **Dashboard**: Overview with KPIs, charts, and quick access to alerts
- **Tractor List**: Grid view of all tractors with health indicators
- **Tractor Detail**: Detailed view with usage history and recommendations
- **Usage Logs**: Table view of all usage entries with filters
- **Alerts**: Priority-sorted maintenance alerts
- **Health Check**: Interactive calculator for health scoring

## Development Notes

- The health calculation is purely rule-based (NO machine learning)
- Frontend is fully responsive (mobile, tablet, desktop)
- Tailwind CSS for styling consistency
- Recharts for data visualization
- React Hot Toast for notifications

## License

MIT License
