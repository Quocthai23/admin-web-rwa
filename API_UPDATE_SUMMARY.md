# API Endpoints & Services Update - Summary

## Overview
Updated and reorganized the API endpoints and services to align with the new asset trading and token management system. Removed redundant endpoints and added comprehensive new features.

---

## 1. Quản lý Tài sản (Assets Management)

### Endpoints
- `GET /admin/assets` - Lấy danh sách tài sản với đầy đủ thông số cấu hình
- `POST /admin/assets` - Tạo tài sản mới (trạng thái chờ duyệt)
- `PATCH /admin/assets/:id` - Cập nhật cấu hình tài sản
- `PATCH /admin/assets/:id/approve` - Duyệt và kích hoạt tài sản lên sàn
- `POST /admin/assets/config/reload` - Tải lại cấu hình tài sản cho Trading Engine
- `PATCH /admin/assets/:id/onboarding/review` - Review quá trình đưa tài sản lên hệ thống

### Service File
📁 `src/services/admin-assets/adminAssetsService.ts`

**Methods:**
- `list()` - Lấy danh sách tài sản
- `create(payload)` - Tạo tài sản mới
- `update(id, payload)` - Cập nhật tài sản
- `approve(id)` - Duyệt tài sản
- `reloadConfig()` - Tải lại cấu hình
- `reviewOnboarding(id)` - Review onboarding

---

## 2. Quản lý Tiếp nhận Tài sản (Onboarding)

### Endpoints
- `GET /admin/onboarding` - Liệt kê các yêu cầu đưa tài sản lên sàn từ User
- `PATCH /admin/onboarding/:id/status` - Cập nhật trạng thái duyệt (Thẩm định, Duyệt, Từ chối)
- `POST /admin/onboarding/:id/tokenize` - Thực hiện đúc (mint) token sau khi đã duyệt tài sản

### Service File (NEW)
📁 `src/services/admin-onboarding/adminOnboardingService.ts`

**Methods:**
- `list()` - Lấy danh sách yêu cầu onboarding
- `updateStatus(id, payload)` - Cập nhật trạng thái
- `tokenize(id, payload)` - Đúc token

---

## 3. Quản lý Thanh toán & Giao dịch (Payment)

### Endpoints
- `GET /admin/transaction` - Xem toàn bộ lịch sử giao dịch của tất cả người dùng
- `PATCH /admin/withdraw/:transactionId/status` - Duyệt hoặc từ chối các yêu cầu rút tiền
- `POST /admin/sweep-funds` - Gom tiền từ các ví người dùng về ví tổng (Master Wallet)

### Service File
📁 `src/services/admin-payment/adminPaymentService.ts`

**Methods:**
- `getTransactionHistories(params)` - Lấy lịch sử giao dịch
- `updateWithdrawTransactionStatus(transactionId, payload)` - Duyệt/Từ chối rút tiền
- `sweepFunds(payload)` - Gom tiền

---

## 4. Quản lý KYC (Định danh người dùng)

### Endpoints
- `GET /kyc/admin/requests` - Liệt kê các yêu cầu xác thực tài khoản đang chờ
- `PATCH /kyc/admin/:userId/approve` - Duyệt hồ sơ KYC cho người dùng
- `PATCH /kyc/admin/:userId/reject` - Từ chối hồ sơ KYC (kèm lý do)

### Service File (NEW)
📁 `src/services/admin-kyc/adminKycService.ts`

**Methods:**
- `getRequests()` - Lấy danh sách yêu cầu KYC
- `approve(userId, payload)` - Duyệt KYC
- `reject(userId, payload)` - Từ chối KYC

---

## 5. Quản lý Hỗ trợ (Support)

### Endpoints
- `GET /admin/support` - Liệt kê các Ticket hỗ trợ từ người dùng
- `POST /admin/support/:id/join` - Admin tham gia vào Ticket để chat với User
- `PATCH /admin/support/:id` - Cập nhật trạng thái Ticket (Đang xử lý, Đã đóng...)

### Service File
📁 `src/services/support/supportService.ts`

**Methods:**
- `list(query)` - Lấy danh sách ticket
- `getById(id)` - Lấy chi tiết ticket
- `update(id, payload)` - Cập nhật ticket
- `join(id)` - Admin tham gia ticket

---

## 6. Quản lý Hoa hồng & Cổ tức (Commissions & Dividends)

### Endpoints
- `GET /commissions/config` - Xem cấu hình tỷ lệ hoa hồng hiện tại
- `PUT /commissions/config/:eventType` - Cập nhật tỷ lệ hoa hồng (cho Trade, Referral...)
- `POST /admin/dividends/distribute` - Tạo lệnh chia cổ tức cho người nắm giữ token

### Service File (NEW)
📁 `src/services/admin-commissions/adminCommissionsService.ts`

**Methods:**
- `getConfig()` - Lấy cấu hình hoa hồng
- `updateConfig(eventType, payload)` - Cập nhật hoa hồng
- `distributeDividends(payload)` - Chia cổ tức

---

## 7. Chuộc lại tài sản (Redemption)

### Endpoints
- `GET /admin/redemptions` - Danh sách các yêu cầu đổi token lấy tài sản thực
- `PATCH /admin/redemptions/:id` - Cập nhật trạng thái quá trình bàn giao tài sản pháp lý
- `POST /admin/redemptions/:id/complete` - Hoàn tất chuộc tài sản (đốt token và đóng dự án)

### Service File (NEW)
📁 `src/services/admin-redemptions/adminRedemptionService.ts`

**Methods:**
- `list()` - Lấy danh sách redemption
- `update(id, payload)` - Cập nhật trạng thái
- `complete(id)` - Hoàn tất redemption

---

## Changes Summary

### New Services Created
✅ `adminOnboardingService.ts` - Quản lý tiếp nhận tài sản
✅ `adminKycService.ts` - Quản lý KYC
✅ `adminCommissionsService.ts` - Quản lý hoa hồng & cổ tức
✅ `adminRedemptionService.ts` - Quản lý chuộc tài sản

### Updated Services
✅ `adminAssetsService.ts` - Thêm create(), approve(), reviewOnboarding()
✅ `adminPaymentService.ts` - Reorganized methods

### Updated Endpoints
✅ `src/services/api/endpoints.ts` - Toàn bộ API endpoints được cập nhật

### Removed Redundant Endpoints
❌ `SUPPORT.TICKET_DETAIL` - Không sử dụng
❌ `SUPPORT.TICKET_MESSAGES` - Không sử dụng
❌ `ADMIN_ASSETS.UPSERT` - Thay thế bằng UPDATE

---

## How to Use

### Import Services
```typescript
import { adminAssetsService } from '@/services/admin-assets';
import { adminOnboardingService } from '@/services/admin-onboarding';
import { adminKycService } from '@/services/admin-kyc';
import { adminPaymentService } from '@/services/admin-payment';
import { adminCommissionsService } from '@/services/admin-commissions';
import { adminRedemptionService } from '@/services/admin-redemptions';
import { supportService } from '@/services/support';
```

### Example Usage
```typescript
// Assets
const assets = await adminAssetsService.list();
const newAsset = await adminAssetsService.create(payload);
await adminAssetsService.approve(assetId);

// Onboarding
const requests = await adminOnboardingService.list();
await adminOnboardingService.updateStatus(id, { status: 'approved' });
const tokenizeResult = await adminOnboardingService.tokenize(id, { amount: 100 });

// KYC
const kycRequests = await adminKycService.getRequests();
await adminKycService.approve(userId);
await adminKycService.reject(userId, { reason: 'Invalid documents' });

// Payment
const transactions = await adminPaymentService.getTransactionHistories();
await adminPaymentService.sweepFunds({ amount: 1000 });

// Commissions
const commConfig = await adminCommissionsService.getConfig();
await adminCommissionsService.updateConfig('trade', { rate: 0.002 });
await adminCommissionsService.distributeDividends(payload);

// Redemption
const redemptions = await adminRedemptionService.list();
await adminRedemptionService.update(id, { status: 'processing' });
await adminRedemptionService.complete(id);
```

---

## File Structure
```
src/services/
├── api/
│   └── endpoints.ts (UPDATED)
├── admin-assets/
│   ├── index.ts (NEW)
│   └── adminAssetsService.ts (UPDATED)
├── admin-payment/
│   ├── index.ts (NEW)
│   └── adminPaymentService.ts (UPDATED)
├── admin-onboarding/
│   ├── index.ts (NEW)
│   └── adminOnboardingService.ts (NEW)
├── admin-kyc/
│   ├── index.ts (NEW)
│   └── adminKycService.ts (NEW)
├── admin-commissions/
│   ├── index.ts (NEW)
│   └── adminCommissionsService.ts (NEW)
├── admin-redemptions/
│   ├── index.ts (NEW)
│   └── adminRedemptionService.ts (NEW)
├── support/
│   └── supportService.ts (EXISTING)
└── ...other services
```

---

## API Configuration
All endpoints are properly configured with:
- Automatic URL encoding for parameters
- Proper HTTP methods (GET, POST, PATCH, PUT)
- Centralized endpoint management
- Type-safe service methods

The API base path follows: `/api/v1/antd`
