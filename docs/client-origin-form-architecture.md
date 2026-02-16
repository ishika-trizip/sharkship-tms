# Client-Origin Form Architecture (same as Client form: Create + Edit)

## 1. Client form reference (what we mirror)

### 1.1 Files involved

| Layer | Client | Client-Origin (to add) |
|-------|--------|------------------------|
| **Schema** | `masters/client/schema.ts` | `masters/client-origin/schema.ts` |
| **Form UI** | `masters/client/_components/client-form.tsx` | `masters/client-origin/_components/client-origin-form.tsx` |
| **Create action** | `actions/client/create-client.ts` | `actions/client-origin/create-client-origin.ts` |
| **Edit fetch** | `actions/client/get-client-for-edit.ts` | `actions/client-origin/get-client-origin-for-edit.ts` |
| **Update action** | `actions/client/update-client.ts` | `actions/client-origin/update-client-origin.ts` |
| **Table** | `masters/client/_components/client-table.tsx` | Already has table; wire form open + `visibleColumns` |

### 1.2 Client form flow (create)

1. User clicks **Create** → `masterForm.openCreate()` → sheet opens with `mode: "create"`.
2. Form uses `clientSchema` + `defaultValues`; no edit query.
3. On submit → `createClient(mapClientFormToCreateInput(values))` → POST `/client/create`.
4. On success → invalidate `["clients"]`, close sheet, toast.

### 1.3 Client form flow (edit)

1. User clicks **Edit** on row → `masterForm.openEdit(row)` → sheet opens with `mode: "edit"`, `clientId: row.id`.
2. Form runs `useQuery(["client-for-edit", clientId], getClientForEdit(clientId))` → GET `/client/edit-display/:id`.
3. When data loads → `form.reset({ ...clientData, clientGroupId, industryTypeIds })`.
4. On submit → `updateClient(clientId, mapClientFormToUpdateInput(values))` → PATCH `/client/update/:id`.
5. On success → invalidate `["clients"]`, close sheet, toast.

### 1.4 Client form structure (UI)

- **Sheet** (right, wide): title "Create Client" / "Edit Client".
- **Sections** (FormSectionCard):
  1. **General Information**: clientCode (edit only), clientName, clientGroup (dropdown), industryTypeIds (MultiSelect), primaryPhoneNo, secondaryPhoneNo, email.
  2. **Registered Address**: GoogleAutocompleteInput + city, state, pincode (auto-fill from Google).
  3. **Billing & Compliance**: GSTField, PanField, billingType, billingOn, creditPeriod, status (edit only).
- **Footer**: Cancel, Submit (disabled when !isDirty or !panVerified or !gstVerified).
- **Dropdowns**: `getClientGroupsDropdown`, `getIndustryTypesDropdown` (cached).

---

## 2. Client-Origin form architecture (same pattern)

### 2.1 Backend (existing + to add)

| Endpoint | Method | Status | Purpose |
|----------|--------|--------|---------|
| `/client-origin/display` | GET | ✅ Exists | List for table |
| `/client-origin/create` | POST | ✅ Exists | Create origin |
| `/client-origin/edit-display/:id` | GET | ❌ To add | Single origin for edit (with clientGroup, clientName, clientIndustries, branchTypeIds) |
| `/client-origin/update/:id` | PATCH | ❌ To add | Update origin |

**Edit-display response** should return one origin with:

- All scalar fields (clientOriginCode, originName, kam, bdManager, opsManager, contact, address, billingType, rateType, status, geoVerified, etc.).
- **clientId** (number).
- **clientGroup** (string or `{ id, groupName }`) for display.
- **clientName** (string) for display.
- **clientIndustries** (string or array) for display only; optional.
- **branchTypeIds** (number[]) for form multiselect (from `clientOriginBranchesId` → `branchTypeId`).

**Update DTO** (PATCH body): same shape as create but without `clientId` (or with clientId if you allow reassign); include `branchTypeIds` for replacing junction rows.

### 2.2 Frontend schema (`client-origin/schema.ts`)

- **clientOriginCode**: optional string (show only in edit, read-only).
- **clientId**: number (required for create; in edit prefill from row, optionally disabled).
- **clientGroupId** / **clientName**: optional; for display only in edit (client dropdown by clientId).
- **originName**, **kam**, **bdManager**, **opsManager**: required strings.
- **branchTypeIds**: optional number[] (multiselect).
- **primaryPhoneNo**, **secondaryPhoneNo**, **email**: optional strings (same validators as client).
- **registeredAddress**, **city**, **state**, **pincode**, **googlePlaceId**, **latitude**, **longitude**: optional (address block).
- **pan**, **gst**: optional strings (PAN/GST validation); **panGstFromClient**: optional boolean.
- **billingType**, **rateType**: optional enums (BillingMethod, RateType).
- **status**, **geoVerified**: optional (status for edit; geoVerified boolean).
- Mappers: `mapClientOriginFormToCreateInput`, `mapClientOriginFormToUpdateInput` (to match backend DTOs).

### 2.3 Frontend form (`client-origin/_components/client-origin-form.tsx`)

- **Props**: `open`, `onOpenChange`, `mode`, `initialData`, `originId?`, `onClose`, `visibleColumns?` (same as client form).
- **Create**: no query; use defaultValues; onSubmit → `createClientOrigin(mapClientOriginFormToCreateInput(values))`.
- **Edit**: `useQuery(["client-origin-for-edit", originId], getClientOriginForEdit(originId))`; on load → `form.reset({ ...data, branchTypeIds })`.
- **Sections**:
  1. **General**: client dropdown (required for create; in edit show client name/group read-only or disabled), originName, kam, bdManager, opsManager, branchTypeIds (MultiSelect from `getBranchTypesDropdown`), primaryPhoneNo, secondaryPhoneNo, email.
  2. **Registered Address**: same as client (GoogleAutocompleteInput + city, state, pincode).
  3. **Billing & PAN/GST**: billingType, rateType; PAN/GST fields + panGstFromClient (checkbox when client has PAN/GST); status (edit only); geoVerified optional.
- **Dropdowns**: `getClientsDropdown` (or client list for select), `getBranchTypesDropdown` (from backend GET branch-type/all or similar).
- **Submit**: Create → POST create; Edit → PATCH update/:id; then invalidate `["client-origins"]`, close, toast.

### 2.4 Server actions

| Action | Purpose |
|--------|---------|
| `create-client-origin.ts` | POST `/client-origin/create` with CreateClientOriginInput (clientId, originName, kam, bdManager, opsManager, branchTypeIds, pan, gst, panGstFromClient, address, billingType, rateType, status, geoVerified). |
| `get-client-origin-for-edit.ts` | GET `/client-origin/edit-display/:id` → returns { success, data: ClientOriginForEdit } with branchTypeIds and client info. |
| `update-client-origin.ts` | PATCH `/client-origin/update/:id` with UpdateClientOriginInput (same as create minus clientId if immutable). |

### 2.5 Table wiring

- In `client-origin-table.tsx`: pass `visibleColumns` to the form; on Create use `masterForm.openCreate()`; on Edit use `masterForm.openEdit(row)` with `originId: row.id`.
- Render `<ClientOriginForm ... visibleColumns={visibleColumnKeys} />` when `masterForm.open` (same as client table).

### 2.6 Column visibility

- Use `visibleColumns` (from display API) to show/hide form fields the same way as client: e.g. show clientOriginCode only in edit when `visibleColumns` includes `clientOriginCode`; show status only in edit when `visibleColumns` includes `status`.

---

## 3. Client-group columns reference (simplified)

- **client-group** is a simpler master: fewer fields, no address/PAN/GST.
- **client-origin** is closer to **client**: many fields, sections, dropdowns (client + branch types), PAN/GST optional, address block.
- So the **architecture to follow is the client form**, not client-group; client-group columns are just a minimal column-def example (groupCode, groupName, status, created_at, etc.).

---

## 4. Implementation order

1. **Backend**: Add `GET client-origin/edit-display/:id` and `PATCH client-origin/update/:id`; add BranchType dropdown endpoint if not present (e.g. GET `/client-origin/branch-types` or `/branch-type/all`).
2. **Frontend schema**: `client-origin/schema.ts` with zod schema + mappers.
3. **Frontend actions**: `create-client-origin.ts`, `get-client-origin-for-edit.ts`, `update-client-origin.ts`; optional `get-clients-dropdown.ts`, `get-branch-types-dropdown.ts`.
4. **Frontend form**: `client-origin/_components/client-origin-form.tsx` (Sheet + sections + dropdowns + PAN/GST + submit).
5. **Table**: Wire form into `client-origin-table.tsx` (open create/edit, pass visibleColumns, originId).

This keeps Client-Origin create/edit **same-to-same** with Client form in structure, flow, and validation.
