# OptiCompare - NextBillion.ai Optimization Comparison Tool

## Original Problem Statement
Build a comparison tool with:
1. Each partition accepts its own NextBillion.ai API key
2. Two partitions to display different results side by side
3. Display overall metrics, route-wise metrics, and graphs
4. Each partition requests a Request ID to fetch results
5. API endpoint: `https://api.nextbillion.io/optimization/v2/result?id=<request_id>&key=<api_key>`

## User Personas
- **Logistics Analysts**: Compare optimization results between different runs
- **Developers**: Test and validate optimization API responses
- **Operations Teams**: Evaluate route efficiency across scenarios

## Core Requirements (Static)
- Dark theme UI
- Independent API key/Request ID per partition
- Metrics: vehicles used, total distance, total duration, jobs
- Route-wise breakdown table
- Comparison charts when both partitions have data

## What's Been Implemented (Feb 16, 2026)
- [x] Dark theme dashboard with grid pattern background
- [x] Partition A & B with independent inputs
- [x] Metrics grid showing distance, duration, vehicles, jobs
- [x] Route details table per partition
- [x] Comparison summary with better/worse indicators
- [x] Bar charts for metric comparison
- [x] Radar chart for normalized performance
- [x] Route-wise distance comparison chart
- [x] Toast notifications for success/error
- [x] Error handling for invalid API credentials
- [x] Backend proxy to NextBillion.ai API

## Prioritized Backlog
### P0 (Critical)
- [x] Core comparison functionality

### P1 (Important)
- [ ] Test with real NextBillion.ai credentials
- [ ] Add map visualization for routes
- [ ] Export comparison to PDF/CSV

### P2 (Nice to Have)
- [ ] Save/load comparison sessions
- [ ] Historical comparison tracking
- [ ] Share comparison via link

## Next Tasks
1. User to test with valid NextBillion.ai API key and Request IDs
2. Add map visualization for route geometry
3. Implement export functionality
