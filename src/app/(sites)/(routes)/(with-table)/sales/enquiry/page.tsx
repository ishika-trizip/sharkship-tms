"use client"

import { DataTable } from "@/components/data-table/data-table"
import { enquiryColumns, Enquiry } from "./columns"

// Mock data for demonstration
const mockData: Enquiry[] = [
  {
    id: "1",
    enquiryNo: "ENQ-2024-001",
    customerName: "John Doe",
    companyName: "Acme Corporation",
    email: "john.doe@acme.com",
    phone: "+1 234 567 8900",
    enquiryType: "Export Shipment",
    status: "in-progress",
    priority: "high",
    createdDate: "2024-02-01",
    assignedTo: "Sales Manager",
  },
  {
    id: "2",
    enquiryNo: "ENQ-2024-002",
    customerName: "Jane Smith",
    companyName: "Tech Solutions Ltd",
    email: "jane.smith@techsol.com",
    phone: "+1 234 567 8901",
    enquiryType: "Import Clearance",
    status: "new",
    priority: "medium",
    createdDate: "2024-02-05",
  },
  {
    id: "3",
    enquiryNo: "ENQ-2024-003",
    customerName: "Robert Johnson",
    companyName: "Global Traders Inc",
    email: "robert.j@globaltraders.com",
    phone: "+1 234 567 8902",
    enquiryType: "Freight Forwarding",
    status: "quoted",
    priority: "urgent",
    createdDate: "2024-02-03",
    assignedTo: "Senior Executive",
  },
  {
    id: "4",
    enquiryNo: "ENQ-2024-004",
    customerName: "Emily Davis",
    companyName: "Prime Enterprises",
    email: "emily.d@primeent.com",
    phone: "+1 234 567 8903",
    enquiryType: "Warehouse Storage",
    status: "converted",
    priority: "medium",
    createdDate: "2024-01-28",
    assignedTo: "Sales Manager",
  },
  {
    id: "5",
    enquiryNo: "ENQ-2024-005",
    customerName: "Michael Brown",
    companyName: "Express Logistics",
    email: "michael.b@expresslog.com",
    phone: "+1 234 567 8904",
    enquiryType: "Custom Clearance",
    status: "closed",
    priority: "low",
    createdDate: "2024-01-25",
    assignedTo: "Executive",
  },
  {
    id: "6",
    enquiryNo: "ENQ-2024-006",
    customerName: "Sarah Wilson",
    companyName: "Ocean Freight Co",
    email: "sarah.w@oceanfreight.com",
    phone: "+1 234 567 8905",
    enquiryType: "Sea Freight",
    status: "in-progress",
    priority: "high",
    createdDate: "2024-02-04",
    assignedTo: "Sales Manager",
  },
  {
    id: "7",
    enquiryNo: "ENQ-2024-007",
    customerName: "David Lee",
    companyName: "Air Cargo Ltd",
    email: "david.l@aircargo.com",
    phone: "+1 234 567 8906",
    enquiryType: "Air Freight",
    status: "new",
    priority: "urgent",
    createdDate: "2024-02-06",
  },
  {
    id: "8",
    enquiryNo: "ENQ-2024-008",
    customerName: "Lisa Anderson",
    companyName: "Global Shipping Inc",
    email: "lisa.a@globalship.com",
    phone: "+1 234 567 8907",
    enquiryType: "Container Shipping",
    status: "in-progress",
    priority: "medium",
    createdDate: "2024-01-30",
    assignedTo: "Sales Manager",
  },
  {
    id: "9",
    enquiryNo: "ENQ-2024-009",
    customerName: "James Wilson",
    companyName: "Pacific Trade Co",
    email: "james.w@pacifictrade.com",
    phone: "+1 234 567 8908",
    enquiryType: "Bulk Cargo",
    status: "quoted",
    priority: "high",
    createdDate: "2024-01-29",
    assignedTo: "Senior Executive",
  },
  {
    id: "10",
    enquiryNo: "ENQ-2024-010",
    customerName: "Maria Garcia",
    companyName: "Import Export Solutions",
    email: "maria.g@iesolutions.com",
    phone: "+1 234 567 8909",
    enquiryType: "Document Clearance",
    status: "new",
    priority: "low",
    createdDate: "2024-02-07",
  },
  {
    id: "11",
    enquiryNo: "ENQ-2024-011",
    customerName: "Thomas Moore",
    companyName: "Continental Freight",
    email: "thomas.m@contfreight.com",
    phone: "+1 234 567 8910",
    enquiryType: "Rail Freight",
    status: "in-progress",
    priority: "medium",
    createdDate: "2024-02-02",
    assignedTo: "Executive",
  },
  {
    id: "12",
    enquiryNo: "ENQ-2024-012",
    customerName: "Patricia Taylor",
    companyName: "Swift Cargo Services",
    email: "patricia.t@swiftcargo.com",
    phone: "+1 234 567 8911",
    enquiryType: "Express Delivery",
    status: "converted",
    priority: "urgent",
    createdDate: "2024-01-27",
    assignedTo: "Sales Manager",
  },
  {
    id: "13",
    enquiryNo: "ENQ-2024-013",
    customerName: "Christopher Martin",
    companyName: "Nordic Transport AS",
    email: "chris.m@nordictrans.com",
    phone: "+1 234 567 8912",
    enquiryType: "Cold Chain Logistics",
    status: "quoted",
    priority: "high",
    createdDate: "2024-01-31",
    assignedTo: "Senior Executive",
  },
  {
    id: "14",
    enquiryNo: "ENQ-2024-014",
    customerName: "Linda Thompson",
    companyName: "Asian Pacific Logistics",
    email: "linda.t@aplogistics.com",
    phone: "+1 234 567 8913",
    enquiryType: "Consolidation Services",
    status: "in-progress",
    priority: "medium",
    createdDate: "2024-02-03",
    assignedTo: "Sales Manager",
  },
  {
    id: "15",
    enquiryNo: "ENQ-2024-015",
    customerName: "Daniel White",
    companyName: "Intercontinental Trade",
    email: "daniel.w@ictrade.com",
    phone: "+1 234 567 8914",
    enquiryType: "Cross Border Transport",
    status: "new",
    priority: "low",
    createdDate: "2024-02-08",
  },
  {
    id: "16",
    enquiryNo: "ENQ-2024-016",
    customerName: "Nancy Harris",
    companyName: "Worldwide Movers",
    email: "nancy.h@wwmovers.com",
    phone: "+1 234 567 8915",
    enquiryType: "Relocation Services",
    status: "closed",
    priority: "medium",
    createdDate: "2024-01-22",
    assignedTo: "Executive",
  },
  {
    id: "17",
    enquiryNo: "ENQ-2024-017",
    customerName: "Kevin Clark",
    companyName: "Euro Logistics GmbH",
    email: "kevin.c@eurologistics.de",
    phone: "+1 234 567 8916",
    enquiryType: "Project Cargo",
    status: "in-progress",
    priority: "urgent",
    createdDate: "2024-02-04",
    assignedTo: "Sales Manager",
  },
]

export default function EnquiryPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Enquiry Management</h2>
      </div>
      
      <DataTable
        data={mockData}
        columns={enquiryColumns}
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
        onCreate={() => console.log("Create new Enquiry")}
        onExport={() => console.log("Export data")}
        onRefresh={() => console.log("Refresh data")}
      />
    </div>
  )
}
