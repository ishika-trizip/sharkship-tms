"use client"

import { DataTable } from "@/components/data-table/data-table"
import { customerKycColumns, CustomerKYC } from "./columns"

// Mock data for demonstration
const mockData: CustomerKYC[] = [
  {
    id: "1",
    customerName: "John Doe",
    companyName: "Acme Corporation",
    email: "john.doe@acme.com",
    phone: "+1 234 567 8900",
    kycStatus: "approved",
    documentType: "GST Certificate",
    submittedDate: "2024-01-15",
    reviewedBy: "Admin User",
  },
  {
    id: "2",
    customerName: "Jane Smith",
    companyName: "Tech Solutions Ltd",
    email: "jane.smith@techsol.com",
    phone: "+1 234 567 8901",
    kycStatus: "pending",
    documentType: "PAN Card",
    submittedDate: "2024-02-01",
  },
  {
    id: "3",
    customerName: "Robert Johnson",
    companyName: "Global Traders Inc",
    email: "robert.j@globaltraders.com",
    phone: "+1 234 567 8902",
    kycStatus: "in-review",
    documentType: "Aadhaar Card",
    submittedDate: "2024-01-28",
  },
  {
    id: "4",
    customerName: "Emily Davis",
    companyName: "Prime Enterprises",
    email: "emily.d@primeent.com",
    phone: "+1 234 567 8903",
    kycStatus: "rejected",
    documentType: "Company Registration",
    submittedDate: "2024-01-20",
    reviewedBy: "Admin User",
  },
  {
    id: "5",
    customerName: "Michael Brown",
    companyName: "Express Logistics",
    email: "michael.b@expresslog.com",
    phone: "+1 234 567 8904",
    kycStatus: "approved",
    documentType: "GST Certificate",
    submittedDate: "2024-01-10",
    reviewedBy: "Manager",
  },
  {
    id: "6",
    customerName: "Sarah Wilson",
    companyName: "Ocean Freight Co",
    email: "sarah.w@oceanfreight.com",
    phone: "+1 234 567 8905",
    kycStatus: "pending",
    documentType: "Trade License",
    submittedDate: "2024-02-05",
  },
  {
    id: "7",
    customerName: "David Martinez",
    companyName: "Continental Exports",
    email: "david.m@contexports.com",
    phone: "+1 234 567 8906",
    kycStatus: "approved",
    documentType: "GST Certificate",
    submittedDate: "2024-01-18",
    reviewedBy: "Manager",
  },
  {
    id: "8",
    customerName: "Linda Taylor",
    companyName: "Pacific Trading LLC",
    email: "linda.t@pacifictrade.com",
    phone: "+1 234 567 8907",
    kycStatus: "in-review",
    documentType: "Bank Statement",
    submittedDate: "2024-02-03",
  },
  {
    id: "9",
    customerName: "James Anderson",
    companyName: "Nordic Shipping AS",
    email: "james.a@nordicship.com",
    phone: "+1 234 567 8908",
    kycStatus: "rejected",
    documentType: "PAN Card",
    submittedDate: "2024-01-25",
    reviewedBy: "Admin User",
  },
  {
    id: "10",
    customerName: "Patricia White",
    companyName: "Global Trade Partners",
    email: "patricia.w@gtp.com",
    phone: "+1 234 567 8909",
    kycStatus: "approved",
    documentType: "Company Registration",
    submittedDate: "2024-01-12",
    reviewedBy: "Manager",
  },
  {
    id: "11",
    customerName: "Christopher Lee",
    companyName: "Asian Logistics Co",
    email: "chris.l@asianlog.com",
    phone: "+1 234 567 8910",
    kycStatus: "pending",
    documentType: "Aadhaar Card",
    submittedDate: "2024-02-07",
  },
  {
    id: "12",
    customerName: "Maria Garcia",
    companyName: "Euro Transport GmbH",
    email: "maria.g@eurotrans.de",
    phone: "+1 234 567 8911",
    kycStatus: "in-review",
    documentType: "GST Certificate",
    submittedDate: "2024-02-02",
  },
  {
    id: "13",
    customerName: "Daniel Thompson",
    companyName: "Swift Cargo Services",
    email: "daniel.t@swiftcargo.com",
    phone: "+1 234 567 8912",
    kycStatus: "approved",
    documentType: "Trade License",
    submittedDate: "2024-01-22",
    reviewedBy: "Admin User",
  },
  {
    id: "14",
    customerName: "Nancy Harris",
    companyName: "Intercontinental Freight",
    email: "nancy.h@icfreight.com",
    phone: "+1 234 567 8913",
    kycStatus: "pending",
    documentType: "PAN Card",
    submittedDate: "2024-02-08",
  },
  {
    id: "15",
    customerName: "Kevin Moore",
    companyName: "Premier Logistics Ltd",
    email: "kevin.m@premierlog.com",
    phone: "+1 234 567 8914",
    kycStatus: "approved",
    documentType: "Bank Statement",
    submittedDate: "2024-01-16",
    reviewedBy: "Manager",
  },
]

export default function CustomerKyc() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Customer KYC Management</h2>
      </div>
      
      <DataTable
        data={mockData}
        columns={customerKycColumns}
        enableSelection={true}
        enableColumnResizing={true}
        enableColumnReordering={true}
        enableGlobalFilter={true}
        enablePagination={true}
        pageSize={10}
        permissions={{
          canCreate: true,
          canUpdate: true,
          canDelete: true,
          canExport: true,
          canView: true,
        }}
        onCreate={() => console.log("Create new KYC")}
        onExport={() => console.log("Export data")}
        onRefresh={() => console.log("Refresh data")}
      />
    </div>
  )
}
