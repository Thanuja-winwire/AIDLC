# Code Generation Plan: warranty-service-platform (single unit)

Sources: stories.md, app-architecture.md, business-logic-model.md, business-rules.md, domain-entities.md, frontend-components.md, unit-of-work.md.
Greenfield. Code lives under `code/backend` (Spring Boot 3, Java 17, Maven, PostgreSQL) and `code/frontend` (React + Vite + Tailwind). Base Java package: `com.warranty.platform`.

## Unit Context
- Stories: US-1 to US-13 (all). No dependencies on other units.
- Entities owned: User, Product, ServiceRequest, StatusHistory, PartUsage, RepairNote.
- Contract: REST surface in app-architecture.md. The frontend calls the exact paths listed there. Vite dev server proxies `/api` to `http://localhost:8080`; the backend defaults to port 8080.
- Tests: JUnit 5 + Spring Boot Test on H2 for the backend, Vitest for the frontend. Tests are written here and run in Verify.

## Steps
- [ ] **Step 1 - Backend foundation**: Maven project, config, domain enums and entities, repositories, exceptions and error format, security (JWT, filter, config, admin seeder), unit test of warranty maths.
- [ ] **Step 2 - Backend business logic and API**: DTOs, services (auth, users, products, warranty, requests lifecycle, parts, notes, history, access policy), controllers, integration tests of lifecycle and auth.
- [ ] **Step 3 - Frontend**: Vite/Tailwind setup, API client, auth context, hooks, UI kit, app shell, all pages and request components, Vitest tests. Enterprise UI baseline applies (no Figma designs for this project).
- [ ] **Step 4 - Documentation and deployment**: README, .gitignore, .env.example, Dockerfiles, nginx config, docker-compose, unit summary.

## File to User Story Map

### Backend build and config
| File path | User stories |
|-----------|--------------|
| code/backend/pom.xml | US-1: Register and sign in (FR-1); US-2: Register a purchased product (FR-2); US-4: Submit a service request (FR-4) |
| code/backend/src/main/resources/application.yml | US-1: Register and sign in (FR-1); US-2: Register a purchased product (FR-2) |
| code/backend/src/test/resources/application-test.yml | US-1: Register and sign in (FR-1); US-4: Submit a service request (FR-4) |
| code/backend/src/main/java/com/warranty/platform/WarrantyServiceApplication.java | US-1: Register and sign in (FR-1) |

### Backend domain
| File path | User stories |
|-----------|--------------|
| code/backend/src/main/java/com/warranty/platform/domain/Role.java | US-1: Register and sign in (FR-1); US-10: Manage users and roles (FR-1, FR-9) |
| code/backend/src/main/java/com/warranty/platform/domain/RequestStatus.java | US-5: Track request status and schedule (FR-5, FR-6); US-8: Update request status (FR-6); US-12: Assign technician and schedule repair (FR-5, FR-6) |
| code/backend/src/main/java/com/warranty/platform/domain/Priority.java | US-4: Submit a service request (FR-4) |
| code/backend/src/main/java/com/warranty/platform/domain/WarrantyState.java | US-3: View warranty status (FR-3) |
| code/backend/src/main/java/com/warranty/platform/domain/User.java | US-1: Register and sign in (FR-1); US-10: Manage users and roles (FR-1, FR-9) |
| code/backend/src/main/java/com/warranty/platform/domain/Product.java | US-2: Register a purchased product (FR-2); US-3: View warranty status (FR-3); US-13: Manage warranty and records (FR-3, FR-8, FR-9) |
| code/backend/src/main/java/com/warranty/platform/domain/ServiceRequest.java | US-4: Submit a service request (FR-4); US-5: Track request status and schedule (FR-5, FR-6); US-12: Assign technician and schedule repair (FR-5, FR-6) |
| code/backend/src/main/java/com/warranty/platform/domain/StatusHistory.java | US-5: Track request status and schedule (FR-5, FR-6); US-6: View my service history (FR-8) |
| code/backend/src/main/java/com/warranty/platform/domain/PartUsage.java | US-9: Log replacement parts and notes (FR-7); US-13: Manage warranty and records (FR-3, FR-8, FR-9) |
| code/backend/src/main/java/com/warranty/platform/domain/RepairNote.java | US-9: Log replacement parts and notes (FR-7); US-6: View my service history (FR-8) |

### Backend repositories
| File path | User stories |
|-----------|--------------|
| code/backend/src/main/java/com/warranty/platform/repository/UserRepository.java | US-1: Register and sign in (FR-1); US-10: Manage users and roles (FR-1, FR-9) |
| code/backend/src/main/java/com/warranty/platform/repository/ProductRepository.java | US-2: Register a purchased product (FR-2); US-13: Manage warranty and records (FR-3, FR-8, FR-9) |
| code/backend/src/main/java/com/warranty/platform/repository/ServiceRequestRepository.java | US-4: Submit a service request (FR-4); US-7: See assigned jobs and schedule (FR-5); US-11: Review and filter all requests (FR-9) |
| code/backend/src/main/java/com/warranty/platform/repository/StatusHistoryRepository.java | US-5: Track request status and schedule (FR-5, FR-6); US-6: View my service history (FR-8) |
| code/backend/src/main/java/com/warranty/platform/repository/PartUsageRepository.java | US-9: Log replacement parts and notes (FR-7) |
| code/backend/src/main/java/com/warranty/platform/repository/RepairNoteRepository.java | US-9: Log replacement parts and notes (FR-7) |

### Backend exceptions and security
| File path | User stories |
|-----------|--------------|
| code/backend/src/main/java/com/warranty/platform/exception/ApiException.java | US-8: Update request status (FR-6); US-12: Assign technician and schedule repair (FR-5, FR-6) |
| code/backend/src/main/java/com/warranty/platform/exception/ErrorResponse.java | US-1: Register and sign in (FR-1); US-2: Register a purchased product (FR-2) |
| code/backend/src/main/java/com/warranty/platform/exception/GlobalExceptionHandler.java | US-1: Register and sign in (FR-1); US-2: Register a purchased product (FR-2); US-8: Update request status (FR-6) |
| code/backend/src/main/java/com/warranty/platform/security/JwtService.java | US-1: Register and sign in (FR-1) |
| code/backend/src/main/java/com/warranty/platform/security/JwtAuthFilter.java | US-1: Register and sign in (FR-1); US-10: Manage users and roles (FR-1, FR-9) |
| code/backend/src/main/java/com/warranty/platform/security/SecurityConfig.java | US-1: Register and sign in (FR-1); US-10: Manage users and roles (FR-1, FR-9) |
| code/backend/src/main/java/com/warranty/platform/security/AdminSeeder.java | US-10: Manage users and roles (FR-1, FR-9) |
| code/backend/src/main/java/com/warranty/platform/security/CurrentUser.java | US-1: Register and sign in (FR-1); US-10: Manage users and roles (FR-1, FR-9) |

### Backend DTOs
| File path | User stories |
|-----------|--------------|
| code/backend/src/main/java/com/warranty/platform/dto/AuthDtos.java | US-1: Register and sign in (FR-1) |
| code/backend/src/main/java/com/warranty/platform/dto/UserDtos.java | US-10: Manage users and roles (FR-1, FR-9) |
| code/backend/src/main/java/com/warranty/platform/dto/ProductDtos.java | US-2: Register a purchased product (FR-2); US-3: View warranty status (FR-3); US-13: Manage warranty and records (FR-3, FR-8, FR-9) |
| code/backend/src/main/java/com/warranty/platform/dto/RequestDtos.java | US-4: Submit a service request (FR-4); US-5: Track request status and schedule (FR-5, FR-6); US-12: Assign technician and schedule repair (FR-5, FR-6) |
| code/backend/src/main/java/com/warranty/platform/dto/PartNoteDtos.java | US-9: Log replacement parts and notes (FR-7) |
| code/backend/src/main/java/com/warranty/platform/dto/HistoryDtos.java | US-6: View my service history (FR-8) |

### Backend services
| File path | User stories |
|-----------|--------------|
| code/backend/src/main/java/com/warranty/platform/service/AuthService.java | US-1: Register and sign in (FR-1) |
| code/backend/src/main/java/com/warranty/platform/service/UserService.java | US-10: Manage users and roles (FR-1, FR-9) |
| code/backend/src/main/java/com/warranty/platform/service/WarrantyService.java | US-3: View warranty status (FR-3); US-13: Manage warranty and records (FR-3, FR-8, FR-9) |
| code/backend/src/main/java/com/warranty/platform/service/ProductService.java | US-2: Register a purchased product (FR-2); US-3: View warranty status (FR-3); US-13: Manage warranty and records (FR-3, FR-8, FR-9) |
| code/backend/src/main/java/com/warranty/platform/service/AccessPolicy.java | US-2: Register a purchased product (FR-2); US-4: Submit a service request (FR-4); US-9: Log replacement parts and notes (FR-7) |
| code/backend/src/main/java/com/warranty/platform/service/ServiceRequestService.java | US-4: Submit a service request (FR-4); US-5: Track request status and schedule (FR-5, FR-6); US-7: See assigned jobs and schedule (FR-5); US-8: Update request status (FR-6); US-11: Review and filter all requests (FR-9); US-12: Assign technician and schedule repair (FR-5, FR-6) |
| code/backend/src/main/java/com/warranty/platform/service/PartUsageService.java | US-9: Log replacement parts and notes (FR-7); US-13: Manage warranty and records (FR-3, FR-8, FR-9) |
| code/backend/src/main/java/com/warranty/platform/service/RepairNoteService.java | US-9: Log replacement parts and notes (FR-7) |
| code/backend/src/main/java/com/warranty/platform/service/ServiceHistoryService.java | US-6: View my service history (FR-8); US-13: Manage warranty and records (FR-3, FR-8, FR-9) |

### Backend controllers
| File path | User stories |
|-----------|--------------|
| code/backend/src/main/java/com/warranty/platform/controller/AuthController.java | US-1: Register and sign in (FR-1) |
| code/backend/src/main/java/com/warranty/platform/controller/UserController.java | US-10: Manage users and roles (FR-1, FR-9) |
| code/backend/src/main/java/com/warranty/platform/controller/ProductController.java | US-2: Register a purchased product (FR-2); US-3: View warranty status (FR-3); US-13: Manage warranty and records (FR-3, FR-8, FR-9) |
| code/backend/src/main/java/com/warranty/platform/controller/ServiceRequestController.java | US-4: Submit a service request (FR-4); US-5: Track request status and schedule (FR-5, FR-6); US-7: See assigned jobs and schedule (FR-5); US-8: Update request status (FR-6); US-11: Review and filter all requests (FR-9); US-12: Assign technician and schedule repair (FR-5, FR-6) |
| code/backend/src/main/java/com/warranty/platform/controller/PartUsageController.java | US-9: Log replacement parts and notes (FR-7); US-13: Manage warranty and records (FR-3, FR-8, FR-9) |
| code/backend/src/main/java/com/warranty/platform/controller/RepairNoteController.java | US-9: Log replacement parts and notes (FR-7) |
| code/backend/src/main/java/com/warranty/platform/controller/ServiceHistoryController.java | US-6: View my service history (FR-8); US-13: Manage warranty and records (FR-3, FR-8, FR-9) |

### Backend tests
| File path | User stories |
|-----------|--------------|
| code/backend/src/test/java/com/warranty/platform/WarrantyServiceTest.java | US-3: View warranty status (FR-3); US-13: Manage warranty and records (FR-3, FR-8, FR-9) |
| code/backend/src/test/java/com/warranty/platform/AuthFlowTest.java | US-1: Register and sign in (FR-1); US-10: Manage users and roles (FR-1, FR-9) |
| code/backend/src/test/java/com/warranty/platform/ServiceLifecycleTest.java | US-4: Submit a service request (FR-4); US-8: Update request status (FR-6); US-9: Log replacement parts and notes (FR-7); US-12: Assign technician and schedule repair (FR-5, FR-6) |

### Frontend config and bootstrap
| File path | User stories |
|-----------|--------------|
| code/frontend/package.json | US-1: Register and sign in (FR-1); US-2: Register a purchased product (FR-2) |
| code/frontend/vite.config.js | US-1: Register and sign in (FR-1) |
| code/frontend/index.html | US-1: Register and sign in (FR-1) |
| code/frontend/tailwind.config.js | US-1: Register and sign in (FR-1) |
| code/frontend/postcss.config.js | US-1: Register and sign in (FR-1) |
| code/frontend/src/main.jsx | US-1: Register and sign in (FR-1) |
| code/frontend/src/App.jsx | US-1: Register and sign in (FR-1); US-10: Manage users and roles (FR-1, FR-9) |
| code/frontend/src/index.css | US-1: Register and sign in (FR-1) |
| code/frontend/src/test/setup.js | US-3: View warranty status (FR-3) |

### Frontend infrastructure
| File path | User stories |
|-----------|--------------|
| code/frontend/src/api/client.js | US-1: Register and sign in (FR-1); US-2: Register a purchased product (FR-2); US-4: Submit a service request (FR-4) |
| code/frontend/src/auth/AuthContext.jsx | US-1: Register and sign in (FR-1) |
| code/frontend/src/auth/ProtectedRoute.jsx | US-1: Register and sign in (FR-1); US-10: Manage users and roles (FR-1, FR-9) |
| code/frontend/src/hooks/useApi.js | US-2: Register a purchased product (FR-2); US-5: Track request status and schedule (FR-5, FR-6); US-6: View my service history (FR-8) |
| code/frontend/src/lib/format.js | US-3: View warranty status (FR-3); US-5: Track request status and schedule (FR-5, FR-6) |

### Frontend components
| File path | User stories |
|-----------|--------------|
| code/frontend/src/components/ui.jsx | US-1: Register and sign in (FR-1); US-2: Register a purchased product (FR-2); US-11: Review and filter all requests (FR-9) |
| code/frontend/src/components/AppShell.jsx | US-1: Register and sign in (FR-1); US-10: Manage users and roles (FR-1, FR-9) |
| code/frontend/src/components/badges.jsx | US-3: View warranty status (FR-3); US-5: Track request status and schedule (FR-5, FR-6) |
| code/frontend/src/components/StatusTimeline.jsx | US-5: Track request status and schedule (FR-5, FR-6) |
| code/frontend/src/components/RequestActions.jsx | US-5: Track request status and schedule (FR-5, FR-6); US-8: Update request status (FR-6); US-12: Assign technician and schedule repair (FR-5, FR-6) |
| code/frontend/src/components/RequestModals.jsx | US-12: Assign technician and schedule repair (FR-5, FR-6); US-8: Update request status (FR-6) |
| code/frontend/src/components/PartsAndNotes.jsx | US-9: Log replacement parts and notes (FR-7); US-13: Manage warranty and records (FR-3, FR-8, FR-9) |
| code/frontend/src/components/HistoryTimeline.jsx | US-6: View my service history (FR-8); US-13: Manage warranty and records (FR-3, FR-8, FR-9) |

### Frontend pages
| File path | User stories |
|-----------|--------------|
| code/frontend/src/pages/LoginPage.jsx | US-1: Register and sign in (FR-1) |
| code/frontend/src/pages/RegisterPage.jsx | US-1: Register and sign in (FR-1) |
| code/frontend/src/pages/DashboardPage.jsx | US-5: Track request status and schedule (FR-5, FR-6); US-7: See assigned jobs and schedule (FR-5); US-11: Review and filter all requests (FR-9) |
| code/frontend/src/pages/ProductListPage.jsx | US-2: Register a purchased product (FR-2); US-3: View warranty status (FR-3) |
| code/frontend/src/pages/ProductFormPage.jsx | US-2: Register a purchased product (FR-2) |
| code/frontend/src/pages/ProductDetailPage.jsx | US-3: View warranty status (FR-3); US-6: View my service history (FR-8); US-13: Manage warranty and records (FR-3, FR-8, FR-9) |
| code/frontend/src/pages/RequestListPage.jsx | US-5: Track request status and schedule (FR-5, FR-6); US-11: Review and filter all requests (FR-9) |
| code/frontend/src/pages/NewRequestPage.jsx | US-4: Submit a service request (FR-4) |
| code/frontend/src/pages/RequestDetailPage.jsx | US-5: Track request status and schedule (FR-5, FR-6); US-8: Update request status (FR-6); US-9: Log replacement parts and notes (FR-7); US-12: Assign technician and schedule repair (FR-5, FR-6) |
| code/frontend/src/pages/TechnicianSchedulePage.jsx | US-7: See assigned jobs and schedule (FR-5) |
| code/frontend/src/pages/UserManagementPage.jsx | US-10: Manage users and roles (FR-1, FR-9) |
| code/frontend/src/pages/NotFoundPage.jsx | US-1: Register and sign in (FR-1) |

### Frontend tests
| File path | User stories |
|-----------|--------------|
| code/frontend/src/lib/format.test.js | US-3: View warranty status (FR-3) |
| code/frontend/src/components/badges.test.jsx | US-3: View warranty status (FR-3); US-5: Track request status and schedule (FR-5, FR-6) |

### Documentation and deployment
| File path | User stories |
|-----------|--------------|
| code/README.md | US-1: Register and sign in (FR-1); US-4: Submit a service request (FR-4) |
| code/.gitignore | US-1: Register and sign in (FR-1) |
| code/.env.example | US-1: Register and sign in (FR-1) |
| code/docker-compose.yml | US-1: Register and sign in (FR-1); US-2: Register a purchased product (FR-2) |
| code/backend/Dockerfile | US-1: Register and sign in (FR-1) |
| code/frontend/Dockerfile | US-1: Register and sign in (FR-1) |
| code/frontend/nginx.conf | US-1: Register and sign in (FR-1) |
