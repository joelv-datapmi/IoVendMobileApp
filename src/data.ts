export type Role = "Employee" | "Kiosk Employee" | "Company Admin" | "Restocker" | "Auditor" | "Super Admin" | "Maintenance"
export type User = {
  name: string
  rfid: string
  id: string
  role: Role
  department: string
  initials: string
  costCenter: string
  shift: string
}
export type Item = {
  id: string
  name: string
  category: string
  art: string
  stock: number
  sku: string
  detail: string
  restricted?: boolean
  calibrated?: boolean
}
export type Holding = {
  id: string
  itemId: string
  state: "Current" | "Assigned" | "Reserved" | "Returned"
  due: string
  machine: string
  condition?: string
  userId?: string
}
export type Event = {
  id: string
  kind: "Pick" | "Return" | "Reservation" | "Approval" | "Restock"
  itemId: string
  machine: string
  time: string
  outcome: string
  user: string
}
export type Approval = {
  id: string
  itemId: string
  name: string
  reason: string
  status: "Pending" | "Approved" | "Rejected" | "Justification requested"
  time: string
}
export type Task = {
  id: string
  itemId: string
  machine: string
  current: number
  target: number
  priority: string
  status: "To do" | "In progress" | "Complete"
  discrepancy?: string
}
export type Store = {
  holdings: Holding[]
  events: Event[]
  approvals: Approval[]
  tasks: Task[]
  pickList: {
    itemId: string
    quantity: number
    userId?: string
  }[]
}

export const users: User[] = [
  {
    name: "Akhil Nath",
    rfid: "RFID-EMP-001",
    id: "EMP-1042",
    role: "Employee",
    department: "Mechanical Engineering",
    initials: "AN",
    costCenter: "CC-204 · Operations",
    shift: "Morning · 06:00–14:00",
  },
  {
    name: "Rohan Shah",
    rfid: "RFID-KSK-002",
    id: "EMP-1068",
    role: "Kiosk Employee",
    department: "Assembly",
    initials: "RS",
    costCenter: "CC-201 · Assembly",
    shift: "Morning · 06:00–14:00",
  },
  {
    name: "Priya Menon",
    rfid: "RFID-ADM-003",
    id: "ADM-1003",
    role: "Company Admin",
    department: "Operations Management",
    initials: "PM",
    costCenter: "CC-100 · Management",
    shift: "Day · 08:00–17:00",
  },
  {
    name: "Arjun Patel",
    rfid: "RFID-RST-004",
    id: "RST-1024",
    role: "Restocker",
    department: "Inventory & Logistics",
    initials: "AP",
    costCenter: "CC-302 · Inventory",
    shift: "Morning · 06:00–14:00",
  },
  {
    name: "Neha Rao",
    rfid: "RFID-AUD-005",
    id: "AUD-1005",
    role: "Auditor",
    department: "Quality & Compliance",
    initials: "NR",
    costCenter: "CC-401 · Quality",
    shift: "Day · 08:00–17:00",
  },
  {
    name: "Dev Kumar",
    rfid: "RFID-SUP-006",
    id: "SUP-1006",
    role: "Super Admin",
    department: "Platform Operations",
    initials: "DK",
    costCenter: "CC-100 · Management",
    shift: "Day · 08:00–17:00",
  },
  {
    name: "Manoj Das",
    rfid: "RFID-MNT-007",
    id: "MNT-1007",
    role: "Maintenance",
    department: "Machine Maintenance",
    initials: "MD",
    costCenter: "CC-304 · Maintenance",
    shift: "Day · 08:00–17:00",
  },
]
export const items: Item[] = [
  {
    id: "wrench",
    name: "Digital Torque Wrench",
    category: "Tools",
    art: "wrench",
    stock: 4,
    sku: "TL-0241",
    detail:
      "Precision tightening for critical assemblies. 5–60 Nm range, ±2% accuracy. Serialized equipment.",
    calibrated: true,
  },
  {
    id: "drill",
    name: "Cordless Drill · 18V",
    category: "Tools",
    art: "drill",
    stock: 6,
    sku: "TL-0183",
    detail:
      "Brushless 18V drill with 2-speed gearing, 13 mm chuck and charged battery. For general assembly tasks.",
  },
  {
    id: "meter",
    name: "Digital Multimeter",
    category: "Instruments",
    art: "meter",
    stock: 3,
    sku: "IN-0082",
    detail:
      "True RMS measurement, CAT III 600V rating. Includes test leads. Calibration valid through 12 Dec 2026.",
    calibrated: true,
  },
  {
    id: "gloves",
    name: "Cut-resistant Gloves",
    category: "PPE",
    art: "gloves",
    stock: 24,
    sku: "PE-0106",
    detail:
      "EN 388 level D cut resistance. Size L. Breathable liner and nitrile-coated grip for precision handling.",
  },
  {
    id: "helmet",
    name: "Safety Helmet",
    category: "PPE",
    art: "helmet",
    stock: 12,
    sku: "PE-0024",
    detail:
      "IS 2925 compliant industrial safety helmet with adjustable 6-point harness. Assigned by your organization.",
  },
  {
    id: "calibrator",
    name: "Precision Calibrator",
    category: "Instruments",
    art: "meter",
    stock: 2,
    sku: "IN-0096",
    detail:
      "High-precision process calibration instrument. Controlled equipment: supervisor approval is required.",
    restricted: true,
    calibrated: true,
  },
  {
    id: "bits",
    name: "Precision Bit Set",
    category: "Consumables",
    art: "drill",
    stock: 0,
    sku: "CO-0071",
    detail:
      "32-piece precision driver bit set. New stock expected tomorrow morning.",
  },
]
export const machines = [
  {
    id: "VM-A1-004",
    name: "Bay 04 · Tool Station",
    location: "Facility A · Ground floor",
    distance: "120 m",
    status: "Online",
    stock: 86,
  },
  {
    id: "VM-A1-003",
    name: "Bay 03 · PPE Station",
    location: "Facility A · Assembly line",
    distance: "240 m",
    status: "Online",
    stock: 62,
  },
  {
    id: "VM-B1-002",
    name: "Warehouse · Aisle 7",
    location: "Facility B · Loading dock",
    distance: "650 m",
    status: "Offline",
    stock: 38,
  },
  {
    id: "VM-A2-004",
    name: "Mezzanine · East Corridor",
    location: "Facility A · Level 1",
    distance: "380 m",
    status: "Offline",
    stock: 54,
  },
]
export const itemById = (id: string) => items.find((item) => item.id === id)!
export const initialStore: Store = {
  holdings: [
    {
      id: "H-01",
      itemId: "wrench",
      state: "Current",
      due: "Today, 14:00",
      machine: "VM-A1-004",
    },
    {
      id: "H-02",
      itemId: "drill",
      state: "Current",
      due: "Tomorrow, 14:00",
      machine: "VM-A1-004",
    },
    {
      id: "H-03",
      itemId: "gloves",
      state: "Current",
      due: "Consumable · No return needed",
      machine: "VM-A1-003",
    },
    {
      id: "H-04",
      itemId: "helmet",
      state: "Assigned",
      due: "Assigned by your organization",
      machine: "VM-A1-003",
    },
    {
      id: "H-05",
      itemId: "meter",
      state: "Reserved",
      due: "Until 14:30 today",
      machine: "VM-A1-004",
    },
    {
      id: "H-06",
      itemId: "meter",
      state: "Returned",
      due: "Returned yesterday, 13:48",
      machine: "VM-A1-004",
      condition: "Good",
    },
  ],
  events: [
    {
      id: "TX-1048",
      kind: "Reservation",
      itemId: "meter",
      machine: "VM-A1-004",
      time: "Today · 10:12",
      outcome: "Reserved",
      user: "Akhil Nath",
    },
    {
      id: "TX-1047",
      kind: "Pick",
      itemId: "gloves",
      machine: "VM-A1-003",
      time: "Today · 08:42",
      outcome: "Completed",
      user: "Akhil Nath",
    },
    {
      id: "TX-1046",
      kind: "Pick",
      itemId: "drill",
      machine: "VM-A1-004",
      time: "Today · 08:35",
      outcome: "Completed",
      user: "Akhil Nath",
    },
    {
      id: "TX-1045",
      kind: "Pick",
      itemId: "wrench",
      machine: "VM-A1-004",
      time: "Today · 08:32",
      outcome: "Completed",
      user: "Akhil Nath",
    },
    {
      id: "TX-1044",
      kind: "Return",
      itemId: "meter",
      machine: "VM-A1-004",
      time: "Yesterday · 13:48",
      outcome: "Good condition",
      user: "Akhil Nath",
    },
    {
      id: "TX-1043",
      kind: "Approval",
      itemId: "calibrator",
      machine: "VM-A1-004",
      time: "Yesterday · 09:16",
      outcome: "Approved",
      user: "Priya Menon",
    },
  ],
  approvals: [
    {
      id: "AP-104",
      itemId: "calibrator",
      name: "Akhil Nath",
      reason:
        "Calibration verification for assembly line 2 before the afternoon shift.",
      status: "Pending",
      time: "12 min ago",
    },
    {
      id: "AP-103",
      itemId: "wrench",
      name: "Rohan Shah",
      reason:
        "Additional torque wrench required for the valve assembly maintenance job.",
      status: "Pending",
      time: "28 min ago",
    },
    {
      id: "AP-102",
      itemId: "gloves",
      name: "Sana Ali",
      reason:
        "Replacement PPE after damage to the current pair during handling.",
      status: "Pending",
      time: "42 min ago",
    },
  ],
  tasks: [
    {
      id: "RS-204",
      itemId: "gloves",
      machine: "VM-A1-003",
      current: 4,
      target: 30,
      priority: "High priority",
      status: "To do",
    },
    {
      id: "RS-203",
      itemId: "drill",
      machine: "VM-A1-004",
      current: 2,
      target: 8,
      priority: "Normal",
      status: "To do",
    },
    {
      id: "RS-202",
      itemId: "helmet",
      machine: "VM-A1-003",
      current: 3,
      target: 12,
      priority: "Normal",
      status: "To do",
    },
  ],
  pickList: [
    { itemId: "drill", quantity: 1 },
    { itemId: "gloves", quantity: 1 },
  ],
}

export function loadStore(): Store {
  try {
    const saved = localStorage.getItem("iov-workspace-v1")
    if (saved) return JSON.parse(saved)
  } catch {
    /* A fresh workspace is safe when local storage is unavailable. */
  }
  return structuredClone(initialStore)
}

export function exportCSV(events: Event[]) {
  const rows = [
    [
      "Transaction",
      "Action",
      "Equipment",
      "Machine",
      "When",
      "Outcome",
      "User",
    ],
    ...events.map((e) => [
      e.id,
      e.kind,
      itemById(e.itemId).name,
      e.machine,
      e.time,
      e.outcome,
      e.user,
    ]),
  ]
  download(
    new Blob(
      [
        rows
          .map((row) =>
            row.map((value) => `"${value.replace(/"/g, '""')}"`).join(","),
          )
          .join("\r\n"),
      ],
      { type: "text/csv;charset=utf-8;" },
    ),
    "ioVend-activity.csv",
  )
}

export function exportPDF(events: Event[]) {
  const lines = [
    "ioVend | Operational activity report",
    "Facility A - Operations",
    " ",
    ...events
      .slice(0, 28)
      .flatMap((e) => [
        `${e.id} | ${e.kind} | ${itemById(e.itemId).name}`,
        `${e.machine} | ${e.time} | ${e.outcome} | ${e.user}`,
        " ",
      ]),
  ]
  const text = lines
    .map(
      (line, i) =>
        `BT /F1 ${
          i === 0 ? 17 : 9
        } Tf 45 ${790 - i * 15} Td (${line.replace(/[^\x20-\x7E]/g, "-").replace(/[()\\]/g, "\\$&")}) Tj ET`,
    )
    .join("\n")
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
  ]
  let doc = "%PDF-1.4\n"
  const offsets = [0]
  objects.forEach((object, i) => {
    offsets.push(doc.length)
    doc += `${i + 1} 0 obj\n${object}\nendobj\n`
  })
  const xref = doc.length
  doc += `xref\n0 6\n0000000000 65535 f \n${offsets
    .slice(1)
    .map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`)
    .join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  download(new Blob([doc], { type: "application/pdf" }), "ioVend-activity.pdf")
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
