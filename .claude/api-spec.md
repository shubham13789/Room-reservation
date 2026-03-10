# Room Reservation API Specification

**Base URL:** `https://rr.test.deploy.nl/v1`

## Authentication

- **Type:** JWT Bearer Token (`Authorization: Bearer <token>`)
- Refresh token is set via HTTP-only cookie

---

## Auth Endpoints

### POST `/auth/signup`
User signup with mandatory 2FA setup.

**Request Body (SignupDto):**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | Yes | User email |
| password | string | Yes | Min 10 chars, must include uppercase, lowercase, number, special char (`!@#$%^&*()`) |
| fullName | string | Yes | Full name |
| otp | string | No | OTP for 2FA verification (second step) |

**Response (201):**
```json
{
  "status": 201,
  "data": {
    "id": 1,
    "qrCode": "data:image/png;base64,...",
    "accessToken": "eyJ..."
  },
  "message": "Signed up successfully. Please perform 2FA verification with a valid OTP."
}
```

---

### POST `/auth/login`
Login with email and password. Returns access token or temp token if 2FA is enabled.

**Request Body (LoginCredentialsDto):**
| Field | Type | Required |
|-------|------|----------|
| email | string | Yes |
| password | string | Yes |

**Response (200):**
```json
{
  "status": 200,
  "data": {
    "accessToken": "eyJ...",
    "isTwoFAEnabled": true
  },
  "message": "Additional step required to verify your identity. Please provide the OTP to proceed."
}
```

---

### POST `/auth/refresh`
Generate new access token from refresh token cookie. No request body needed.

**Response (200):**
```json
{
  "status": 200,
  "data": { "accessToken": "eyJ..." }
}
```

---

### POST `/auth/2fa/authenticate`
Verify OTP for 2FA login. **Requires Bearer token** (temp token from login or toggle).

**Request Body (TwoFactorAuthDto):**
| Field | Type | Required |
|-------|------|----------|
| otp | string | Yes |

**Response (200):**
```json
{
  "status": 200,
  "data": { "accessToken": "eyJ..." }
}
```

---

### GET `/auth/google-sso`
Initiates Google OAuth flow. Open in browser to trigger redirect.

---

### POST `/auth/google-sso/callback`
Complete Google SSO with the auth code from redirect URL query params.

**Request Body (GoogleSSOCallbackDto):**
| Field | Type | Required |
|-------|------|----------|
| code | string | Yes |

**Response (200/201):**
```json
{
  "status": 200,
  "data": { "id": 1, "accessToken": "eyJ..." }
}
```

---

### PATCH `/auth/2fa/toggle`
Enable or disable 2FA. **Requires Bearer token.**

**Request Body (ToggleTwoFactorAuthDto):**
| Field | Type | Required |
|-------|------|----------|
| isTwoFAEnabled | boolean | Yes |

**Response (200):**
```json
{
  "status": 200,
  "data": { "accessToken": "eyJ...", "isTwoFAEnabled": true, "qrCode": "..." }
}
```

---

### POST `/auth/logout`
Logout and clear refresh token cookie.

**Response (200):**
```json
{ "status": 200, "message": "You have logged out successfully" }
```

---

## Room Endpoints

### GET `/rooms`
Fetch all rooms. **Requires Bearer token.**

**Response (200):**
```json
{
  "status": 200,
  "data": {
    "list": [
      { "id": 1, "roomName": "Diversity", "pax": 5, "hexColor": "CC0000" }
    ]
  }
}
```

### GET `/rooms/{id}`
Get single room details. **Requires Bearer token.**

**Path Params:** `id` (number)

**Response (200):**
```json
{
  "status": 200,
  "data": { "id": 1, "roomName": "Diversity", "pax": 5, "hexColor": "CC0000" }
}
```

---

## User Endpoints

### GET `/users`
Retrieve paginated user list.

**Query Params:**
| Param | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| userStatusId | number | No | — | Filter by user status (from `/users/user-status`) |
| pageNo | number | Yes | 1 | Page number |
| limit | number | Yes | 10 | Items per page |

**Response (200):**
```json
{
  "status": 200,
  "message": "User List fetched.",
  "data": {
    "list": [
      { "id": 1, "fullName": "Developer", "email": "johndoe@example.com", "userStatusId": 1 }
    ],
    "pagination": { "limit": 10, "pageNo": 1, "numberOfPages": 5, "totalItemCount": 50 }
  }
}
```

### GET `/users/user-status`
Get all user statuses.

**Response (200):**
```json
{
  "status": 200,
  "data": {
    "list": [
      { "id": 1, "userStatus": "Active" }
    ]
  }
}
```

### PATCH `/users/{id}/promote-to-admin`
Promote user to admin. **Requires Bearer token.**

**Path Params:** `id` (number)

**Response (200):**
```json
{ "status": 200, "message": "User promoted to admin succesfully." }
```

---

## Meeting Room Booking Endpoints

### POST `/booked-meeting-rooms`
Create a booking. Supports recurring meetings. Emits `onMeetingCreated` WebSocket event. **Requires Bearer token.**

**Request Body (CreateBookedMeetingRoomDto):**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| agenda | string | Yes | Max 40 chars |
| meetingDate | string | Yes | Format: `YYYY-MM-DD` |
| meetingEndDate | string | No | End date for recurring meetings, format: `YYYY-MM-DD` |
| startTime | string | Yes | 24h format: `HH:MM` |
| endTime | string | Yes | 24h format: `HH:MM` |
| roomId | number | Yes | Room ID |
| userId | number | Yes | Organizer user ID |
| memberIds | number[] | No | Participant user IDs |
| isRecurring | boolean | Yes | Default: false |
| recurrencePatternId | number | No | 1=days, 2=weeks, 3=months |
| frequency | number | No | e.g., every 2 days. Default: 1 |
| weekdayId | number | No | 1-7 (Sunday=1, Monday=2, etc.) |

**Response (201):**
```json
{ "status": 201, "data": { "id": 1 }, "message": "Meeting room booked successfully!" }
```

---

### GET `/booked-meeting-rooms`
List bookings (paginated, filterable). **Requires Bearer token.**

**Query Params:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| roomId | number | No | Filter by room |
| fromDate | string | No | Format: `YYYY-MM-DD` |
| toDate | string | No | Format: `YYYY-MM-DD` |
| status | string | No | `UPCOMING`, `IN_PROGRESS`, or `COMPLETED` |
| searchTerm | string | No | Filter by agenda or room name |
| myBookingsOnly | boolean | No | Default: false |
| pageNo | number | Yes | Min: 1, default: 1 |
| limit | number | Yes | Min: 1, default: 10 |

**Response (200):**
```json
{
  "status": 200,
  "message": "Fetched meeting room list!",
  "data": {
    "list": [
      {
        "id": 44,
        "agenda": "Morning Standup Meeting",
        "meetingDate": "2024-10-01",
        "startDateTime": "2024-09-30T21:00:00.000Z",
        "endDateTime": "2024-09-30T21:05:00.000Z",
        "createdAt": "2024-09-25T06:07:42.648Z",
        "room": { "id": 1, "roomName": "Diversity", "hexColor": "CC0000" },
        "paxCount": 2
      }
    ],
    "pagination": { "limit": 1, "pageNo": 1, "numberOfPages": 10, "totalItemCount": 10 }
  }
}
```

---

### GET `/booked-meeting-rooms/{id}`
Get booking details. **Requires Bearer token.**

**Path Params:** `id` (number)

**Response (200):**
```json
{
  "status": 200,
  "message": "Fetched meeting room details.",
  "data": {
    "id": 1,
    "agenda": "Kick Off Meeting",
    "meetingDate": "2024-10-02",
    "meetingEndDate": "2024-10-02",
    "startDateTime": "2024-10-02T07:00:00.000Z",
    "endDateTime": "2024-10-02T07:30:00.000Z",
    "frequency": null,
    "parentId": null,
    "createdAt": "2024-09-19T10:27:40.523Z",
    "room": { "id": 1, "roomName": "Diversity", "pax": 5, "hexColor": "CC0000" },
    "user": { "id": 1, "fullName": "Developer", "email": "johndoe@example.com" },
    "isRecurring": false,
    "members": [{ "id": 2, "fullName": "Developer Two", "email": "janedoe@example.com" }]
  }
}
```

---

### PATCH `/booked-meeting-rooms/{id}`
Update a booking. Emits `onMeetingUpdated` WebSocket event. **Requires Bearer token.**

**Path Params:** `id` (number)

**Request Body (UpdateBookedMeetingRoomDto):**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| agenda | string | No | Max 40 chars |
| meetingDate | string | No | Format: `YYYY-MM-DD` |
| meetingEndDate | string | No | Format: `YYYY-MM-DD` |
| startTime | string | No | 24h format: `HH:MM` |
| endTime | string | No | 24h format: `HH:MM` |
| roomId | number | No | Room ID |
| memberIds | number[] | No | Participant user IDs |
| isRecurring | boolean | No | Default: false |
| recurrencePatternId | number | No | 1=days, 2=weeks, 3=months |
| frequency | number | No | Default: 1 |
| weekdayId | number | No | 1-7 (Sunday=1) |
| option | string | No | `SELECTED` or `SELECTED_AND_UPCOMING` |

**Response (200):**
```json
{ "status": 200, "message": "Meeting room updated successfully!" }
```

---

### DELETE `/booked-meeting-rooms/{id}`
Delete a booking. Emits `onMeetingDeleted` WebSocket event. **Requires Bearer token.**

**Path Params:** `id` (number)

**Query Params:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| option | string | No | `SELECTED` or `SELECTED_AND_UPCOMING` |

**Response (200):**
```json
{ "status": 200, "message": "Booked room meetings deleted successfully." }
```

---

## Common Schemas

### ResponseTypeDTO
```json
{ "status": 200, "message": "...", "data": {} }
```

### ErrorResponseDTO
```json
{
  "statusCode": 400,
  "url": "/v1/auth/signup",
  "method": "POST",
  "message": ["error message"],
  "timestamp": "2024-09-27T10:47:31.068Z"
}
```

### Pagination
```json
{ "limit": 10, "pageNo": 1, "numberOfPages": 5, "totalItemCount": 50 }
```

## WebSocket Events

Events emitted on booking changes:
- `onMeetingCreated` — when a meeting is created
- `onMeetingUpdated` — when a meeting is updated
- `onMeetingDeleted` — when a meeting is deleted

**Payload (WebSocketEmitPayloadDTO):**
```json
{
  "eventType": "CREATE" | "UPDATE" | "DELETE",
  "data": {
    "id": 1,
    "agenda": "Daily standup",
    "isRecurring": false,
    "meetingDate": "2024-10-13",
    "meetingEndDate": "2024-10-13"
  }
}
```
