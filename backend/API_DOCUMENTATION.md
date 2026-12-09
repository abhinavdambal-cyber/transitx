# TransitX Backend API Documentation

Base URL (local development): `http://localhost:5000/api`

All responses are JSON. Secret credentials (such as `SUPABASE_SECRET_KEY`) are used strictly on the server and are never exposed in API responses.

---

## CORS & Environment Configuration

Set `FRONTEND_URL` in `backend/.env` to allow your React/Next.js frontend origin:

```env
FRONTEND_URL=http://localhost:3000
```

- Multiple origins can be comma-separated (e.g. `http://localhost:3000,http://localhost:5173`).
- In production (`NODE_ENV=production`), only origins listed in `FRONTEND_URL` are allowed.

---

## Endpoints

### 1. Health Check
- **Method & Path:** `GET /api/health`
- **Description:** Verifies that the Express server is running.
- **Status Codes:** `200 OK`
- **Example Response (`200`):**
```json
{
  "status": "ok",
  "service": "TransitX Backend",
  "timestamp": "2026-12-09T06:58:36.792Z"
}
```

---

### 2. Database Connectivity Check
- **Method & Path:** `GET /api/db-check`
- **Description:** Verifies that the backend can reach and authenticate with Supabase.
- **Status Codes:** `200 OK`, `500 Internal Server Error`
- **Example Response (`200`):**
```json
{
  "status": "ok",
  "message": "Supabase database connection successful",
  "timestamp": "2026-12-09T06:35:24.827Z"
}
```

---

### 3. List All Buses (with Route & Latest GPS Position)
- **Method & Path:** `GET /api/buses`
- **Description:** Returns all buses along with their assigned route and latest simulated GPS position.
- **Status Codes:** `200 OK`, `500 Internal Server Error`
- **Example Response (`200`):**
```json
{
  "status": "ok",
  "count": 3,
  "data": [
    {
      "id": 1,
      "bus_number": "KA25-001",
      "route_id": 1,
      "bus_status": "active",
      "routes": {
        "id": 1,
        "route_name": "Route 1",
        "start_point": "Hubballi CBT",
        "end_point": "Dharwad CBT"
      },
      "bus_positions": [
        {
          "id": 472,
          "bus_id": 1,
          "latitude": 15.347,
          "longitude": 75.137,
          "speed": 19.8,
          "recorded_at": "2026-12-09T06:52:26.737+00:00"
        }
      ]
    }
  ]
}
```

---

### 4. Get Latest Position for a Bus
- **Method & Path:** `GET /api/buses/:id/position`
- **Description:** Returns the latest recorded GPS position for a specific bus.
- **Status Codes:** `200 OK`, `400 Bad Request`, `404 Not Found`, `500 Internal Server Error`
- **Example Response (`200`):**
```json
{
  "status": "ok",
  "data": {
    "bus_id": 1,
    "bus_number": "KA25-001",
    "latitude": 15.38825,
    "longitude": 75.10565,
    "speed": 16.6,
    "recorded_at": "2026-12-09T06:52:26.482+00:00"
  }
}
```

---

### 5. Get Demo ETA for a Bus
- **Method & Path:** `GET /api/buses/:id/eta`
- **Description:** Calculates Haversine distance and estimated travel time in minutes to the demo next stop on the bus's route.
- **Status Codes:** `200 OK`, `400 Bad Request`, `404 Not Found`, `500 Internal Server Error`
- **Example Response (`200`):**
```json
{
  "status": "ok",
  "data": {
    "bus_id": 1,
    "bus_number": "KA25-001",
    "next_stop_id": 2,
    "next_stop_name": "Hosur Cross",
    "distance_km": 1.08,
    "speed_kmh": 23.5,
    "eta_minutes": 2.8
  }
}
```

---

### 6. List All Routes
- **Method & Path:** `GET /api/routes`
- **Description:** Returns all transit routes ordered by ID.
- **Status Codes:** `200 OK`, `500 Internal Server Error`
- **Example Response (`200`):**
```json
{
  "status": "ok",
  "count": 3,
  "data": [
    {
      "id": 1,
      "route_name": "Route 1",
      "start_point": "Hubballi CBT",
      "end_point": "Dharwad CBT"
    }
  ]
}
```

---

### 7. Get Ordered Stops for a Route
- **Method & Path:** `GET /api/routes/:id/stops`
- **Description:** Returns route details and its ordered stops via `route_stops`.
- **Status Codes:** `200 OK`, `400 Bad Request`, `404 Not Found`, `500 Internal Server Error`
- **Example Response (`200`):**
```json
{
  "status": "ok",
  "data": {
    "route": {
      "id": 1,
      "route_name": "Route 1",
      "start_point": "Hubballi CBT",
      "end_point": "Dharwad CBT"
    },
    "stops": [
      {
        "id": 1,
        "stop_name": "Hubballi CBT",
        "latitude": 15.347,
        "longitude": 75.137,
        "stop_order": 1
      }
    ]
  }
}
```

---

### 8. List All Stops
- **Method & Path:** `GET /api/stops`
- **Description:** Returns all bus stops ordered by ID.
- **Status Codes:** `200 OK`, `500 Internal Server Error`
- **Example Response (`200`):**
```json
{
  "status": "ok",
  "count": 0,
  "data": []
}
```

---

### 9. List Active Alerts
- **Method & Path:** `GET /api/alerts`
- **Description:** Returns active alerts (`is_active = true`) ordered by `created_at` descending.
- **Status Codes:** `200 OK`, `500 Internal Server Error`
- **Example Response (`200`):**
```json
{
  "status": "ok",
  "count": 0,
  "data": []
}
```
