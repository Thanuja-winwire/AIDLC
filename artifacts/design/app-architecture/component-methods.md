# Component Methods

Signatures only. Detailed business rules are defined in Functional Design.

## AuthService
- `AuthResponse register(RegisterRequest)` creates a Customer account
- `AuthResponse login(LoginRequest)` returns JWT and user info
- `UserDto currentUser()`

## UserService
- `List<UserDto> listUsers(Role roleFilter)` (Admin)
- `UserDto createTechnician(CreateUserRequest)` (Admin)
- `UserDto changeRole(Long userId, Role role)` (Admin)
- `List<UserDto> listTechnicians()` (Admin)

## ProductService
- `ProductDto register(ProductRequest)` (Customer, owner = caller)
- `List<ProductDto> list()` own for Customer, all for Admin
- `ProductDto get(Long id)`
- `ProductDto update(Long id, ProductRequest)`
- `void delete(Long id)`
- `ProductDto updateWarranty(Long id, int months)` (Admin)

## WarrantyService
- `LocalDate computeExpiry(LocalDate purchaseDate, int months)`
- `WarrantyStatus statusOf(Product, LocalDate today)` returns ACTIVE/EXPIRED and days remaining
- `boolean isInWarranty(Product, LocalDate at)`

## ServiceRequestService
- `ServiceRequestDto submit(Long productId, SubmitRequest)` flags in/out of warranty
- `Page<ServiceRequestDto> list(RequestFilter)` scoped by role; filters: status, technician, date range
- `ServiceRequestDto get(Long id)`
- `ServiceRequestDto assign(Long id, Long technicianId)` (Admin)
- `ServiceRequestDto schedule(Long id, OffsetDateTime repairAt)` (Admin)
- `ServiceRequestDto start(Long id)` (assigned Technician)
- `ServiceRequestDto complete(Long id, CompleteRequest)` (assigned Technician/Admin)
- `ServiceRequestDto cancel(Long id)` (owner Customer before In Progress, or Admin)

## PartUsageService
- `PartUsageDto add(Long requestId, PartRequest)` (Technician/Admin)
- `List<PartUsageDto> list(Long requestId)`
- `void remove(Long requestId, Long partId)` (Admin)

## RepairNoteService
- `RepairNoteDto add(Long requestId, NoteRequest)` (Technician/Admin)
- `List<RepairNoteDto> list(Long requestId)`

## ServiceHistoryService
- `List<HistoryEntryDto> forProduct(Long productId)` derived on read from ServiceRequest, StatusHistory, PartUsage, RepairNote
- `List<HistoryEntryDto> forCustomer(Long customerId)`

## AccessPolicy
- `void requireProductAccess(Product)`
- `void requireRequestAccess(ServiceRequest)`
- `void requireAssignedTechnicianOrAdmin(ServiceRequest)`

## Error Contract
`ErrorResponse { code, message, fieldErrors[{field, message}], timestamp }`; mapped from NotFoundException (404), ForbiddenException (403), ValidationException/MethodArgumentNotValid (400), InvalidTransitionException (409).

## Frontend
- `useAuth(): {user, login, logout, register}`
- Query hooks: `useProducts`, `useProduct(id)`, `useRequests(filter)`, `useRequest(id)`, `useParts(id)`, `useHistory(productId)`, `useUsers()`
- Mutation hooks: `useRegisterProduct`, `useSubmitRequest`, `useAssign`, `useSchedule`, `useStart`, `useComplete`, `useCancel`, `useAddPart`, `useAddNote`
