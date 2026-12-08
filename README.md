# Smart Ambulance and Emergency Management System

A web-based application designed to organize emergency requests, manage ambulance availability, prioritize cases, and support route planning through Data Structures and Algorithms concepts.

## Project Overview

In emergency situations, managing requests, ambulance availability, and response routes in an organized way is important. This project provides a centralized website where authorized users can manage patient and emergency information, assign ambulances, update case statuses, and view system information through a dashboard.

## Main Features

* Role-based access for **Admin**, **Dispatcher**, and **Hospital Staff**
* Dashboard overview of emergency requests, critical cases, and ambulance availability
* Patient information management
* Emergency registration and management
* Emergency priority levels (**P1–P4**)
* Ambulance information and status management
* Ambulance assignment to emergency cases
* Emergency status updates, such as Pending, Assigned, On the Way, Completed, and Cancelled
* Route Management module demonstrating graph-based route representation and shortest-path calculation
* Database storage for patient, ambulance, emergency, and history records

> Note: Real-time GPS tracking, live traffic updates, and integration with external ambulance or hospital services are not included unless separately implemented.

## Data Structures and Algorithms

|Concept|Purpose in the Project|
|-|-|
|**Queue (FIFO)**|Represents orderly handling of incoming emergency requests|
|**Min Heap / Priority Queue**|Supports priority-based processing so more urgent cases can be considered first|
|**Graph**|Represents locations and road connections|
|**Dijkstra's Shortest Path Algorithm**|Calculates a shortest-distance route through a weighted graph|

These concepts help demonstrate how data structures and algorithms can support emergency-management workflows.

## Technology Stack

### Frontend

* React
* Vite
* Tailwind CSS

### Backend

* Node.js
* Express.js
* TypeScript

### Database

* SQLite
* better-sqlite3

### Other Tools

* Visual Studio Code
* npm
* Git / GitHub (if used for version control)

## System Architecture

```text
User
 |
 v
React + Vite + Tailwind CSS
 |
 | API Request / Response
 v
Node.js + Express + TypeScript
 |
 | Database Operations
 v
SQLite (better-sqlite3)
 |
 v
Patients | Ambulances | Emergencies | Emergency History
```

## Application Workflow

1. An authorized user logs in.
2. The user opens the dashboard to view system information.
3. A dispatcher registers patient and emergency details.
4. The emergency record is stored in the database with its priority and status.
5. The dispatcher checks ambulance availability and assigns an ambulance.
6. The Route Management module represents the route as a graph and can calculate a shortest-distance path using Dijkstra's algorithm.
7. The emergency and ambulance statuses are updated as the case progresses.
8. Emergency records and relevant history remain stored in the database.

## Database Tables

|Table|Description|
|-|-|
|`patients`|Stores patient information|
|`ambulances`|Stores ambulance details and availability/status|
|`emergencies`|Stores emergency details, priority, assignment, and status|
|`emergency\\\_history`|Stores emergency-related history or updates|

## Getting Started

### Prerequisites

Install the following before running the project:

* Node.js (LTS version recommended)
* npm
* Git (optional)

### Installation

1. Clone the repository or download the project:

```bash
   git clone <repository-url>
   ```

2. Move into the project directory:

```bash
   cd <project-folder>
   ```

3. Install dependencies:

```bash
   npm install
   ```

4. Start the application using the scripts configured in the project:

```bash
   npm run dev
   ```

> If the frontend and backend are configured as separate applications, install dependencies and run the development command in each respective folder. Check the `package.json` files for the exact available scripts.

## User Roles

### Admin

* Accesses the administrative dashboard
* Monitors system information and records
* Manages system operations according to available permissions

### Dispatcher

* Registers and manages emergency requests
* Checks ambulance availability
* Assigns ambulances
* Updates emergency statuses

### Hospital Staff

* Accesses hospital-related information and functions allowed by the application

## Future Enhancements

* Real-time GPS-based ambulance tracking
* Live traffic-aware route optimization
* Notifications to hospitals and emergency contacts
* Integration with external ambulance services
* Mobile-friendly dedicated application
* Advanced analytics and response-time reports

## Academic Project

**Project Title:** Smart Ambulance and Emergency Management System  
**Subject:** Data Structures  
**Department:** Artificial Intelligence and Data Science  
**Institution:** Vishwakarma Institute of Technology (VIT), Pune

### Project Team

|Name|Roll No.|
|-|-|
|Ishwari Vinod Barole|02|
|Saniya Faruk Khan|06|
|Anushka Santosh  Kadam|08|
|Sukanya Ankush Kanase|09|
|Tamboli Adiba Sajid|10|

## Disclaimer

This project is an academic prototype for demonstrating emergency-management workflows and Data Structures and Algorithms. It is not a certified emergency dispatch service and should not be used as a replacement for official emergency services.



