# Smart Warehouse Management System

An intelligent warehouse management system designed to optimize operations through smart allocation, workflow automation, and real-time monitoring.

## Features

- **Dashboard**: Real-time overview of warehouse operations and metrics
- **Order Management**: Track and manage incoming orders
- **Inventory Management**: Monitor stock levels and item locations
- **Smart Allocation**: AI-powered allocation engine for optimal item placement
- **Dispatch Management**: Streamlined order dispatch and fulfillment
- **Picking & Packing**: Optimized workflows for order preparation
- **Quality Checks**: Automated quality assurance procedures
- **Exception Handling**: Intelligent detection and management of anomalies
- **Analytics**: Detailed insights into warehouse performance
- **Bottleneck Analysis**: Identify and resolve workflow bottlenecks
- **Priority Management**: Intelligent priority-based task scheduling
- **Replenishment**: Automated inventory replenishment recommendations

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla JS)
- **Backend**: Python (Flask)
- **Components**: Modular component system with reusable UI elements
- **State Management**: Centralized store for application state

## Project Structure

```
├── index.html                 # Main HTML entry point
├── project.py               # Project configuration
├── server.py                # Python backend server
├── css/                     # Stylesheets
│   ├── components.css       # Component styles
│   ├── dashboard.css        # Dashboard specific styles
│   ├── layout.css           # Layout styles
│   ├── modals.css           # Modal styles
│   ├── variables.css        # CSS variables
│   └── views.css            # View-specific styles
├── js/                      # JavaScript application code
│   ├── app.js              # Main application entry
│   ├── components/         # Reusable UI components
│   ├── engine/             # Business logic engines
│   ├── models/             # Data models
│   ├── store/              # State management
│   └── views/              # Page views
```

## Getting Started

### Prerequisites

- Python 3.7+
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Start the backend server:
```bash
python server.py
```

3. Open `index.html` in your web browser or access the application at `http://localhost:5000`

## Usage

Navigate through different views using the sidebar:
- **Dashboard**: Overview of warehouse metrics
- **Orders**: Manage incoming and outgoing orders
- **Inventory**: View and manage inventory items
- **Picking/Packing**: Execute order fulfillment
- **Dispatch**: Manage order dispatch
- **Quality Check**: Perform quality assurance
- **Exceptions**: Handle anomalies and exceptions
- **Analytics**: View detailed performance analytics

## Key Engines

- **AllocationEngine**: Optimizes item placement based on demand and accessibility
- **BottleneckEngine**: Identifies workflow inefficiencies
- **DecisionEngine**: Provides intelligent recommendations
- **ExceptionEngine**: Detects and flags operational exceptions
- **PriorityEngine**: Manages task prioritization
- **ReplenishmentEngine**: Predicts and suggests inventory replenishment
- **WorkflowEngine**: Coordinates complex warehouse operations

## License

All rights reserved.

## Support

For issues or questions, please contact the development team.
