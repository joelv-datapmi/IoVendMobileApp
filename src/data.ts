import bitSetImage from "./imports/equipment/precision-bit-set.jpg"
import drillImage from "./imports/equipment/cordless-drill.jpg"
import glovesImage from "./imports/equipment/safety-gloves.jpg"
import helmetImage from "./imports/equipment/safety-helmet.jpg"
import meterImage from "./imports/equipment/multimeter.jpg"
import wrenchImage from "./imports/equipment/torque-wrench.jpg"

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
  image: string
  imageAlt: string
  imageCredit: string
  stock: number
  sku: string
  detail: string
  specifications: string[]
  safety: string
  usage: string
  manufacturer: string
  reference: string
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
    image: wrenchImage,
    imageAlt: "Industrial torque wrench on a work surface",
    imageCredit: "Equipment image · Tekton / Unsplash",
    stock: 4,
    sku: "TL-0241",
    detail:
      "Precision tightening for critical assemblies. 5–60 Nm range, ±2% accuracy. Serialized equipment.",
    specifications: [
      "5–60 Nm operating range",
      "±2% clockwise accuracy",
      "3/8 inch drive",
      "Serialized asset",
    ],
    safety:
      "Inspect the drive and handle before use. Wear eye protection and never exceed the rated torque range.",
    usage:
      "Select the approved torque value, tighten steadily, and stop at the audible and haptic alert.",
    manufacturer: "Norbar Industrial Tools",
    reference: "Model TTi60 · Asset standard TL-SPEC-24",
    calibrated: true,
  },
  {
    id: "drill",
    name: "Cordless Drill · 18V",
    category: "Tools",
    art: "drill",
    image: drillImage,
    imageAlt: "Cordless industrial drill on a workbench",
    imageCredit: "Equipment image · Syed Hussaini / Unsplash",
    stock: 6,
    sku: "TL-0183",
    detail:
      "Brushless 18V drill with 2-speed gearing, 13 mm chuck and charged battery. For general assembly tasks.",
    specifications: [
      "18V brushless motor",
      "13 mm keyless chuck",
      "Two-speed gearbox",
      "Battery and side handle included",
    ],
    safety:
      "Wear eye protection, secure the workpiece and remove the battery before changing bits.",
    usage:
      "Confirm the correct bit and speed, then collect the charged battery with the tool.",
    manufacturer: "DeWalt Industrial",
    reference: "18V XR platform · Reference TL-0183",
  },
  {
    id: "meter",
    name: "Digital Multimeter",
    category: "Instruments",
    art: "meter",
    image: meterImage,
    imageAlt: "Digital multimeter on an electronics work surface",
    imageCredit: "Equipment image · Nekhil R / Unsplash",
    stock: 3,
    sku: "IN-0082",
    detail:
      "True RMS measurement, CAT III 600V rating. Includes test leads. Calibration valid through 12 Dec 2026.",
    specifications: [
      "True RMS measurement",
      "CAT III 600V",
      "Auto-ranging display",
      "Test leads included",
    ],
    safety:
      "Verify the meter and leads on a known source before testing. Observe the CAT rating and PPE procedure.",
    usage:
      "Select the correct function before connecting leads. Return the instrument with leads secured.",
    manufacturer: "Fluke Corporation",
    reference: "Model 117 · Calibration record CAL-0082",
    calibrated: true,
  },
  {
    id: "gloves",
    name: "Cut-resistant Gloves",
    category: "PPE",
    art: "gloves",
    image: glovesImage,
    imageAlt: "Industrial safety gloves with hand tools",
    imageCredit: "Equipment image · Matthew Moloney / Unsplash",
    stock: 24,
    sku: "PE-0106",
    detail:
      "EN 388 level D cut resistance. Size L. Breathable liner and nitrile-coated grip for precision handling.",
    specifications: [
      "EN 388 cut level D",
      "Size L",
      "Nitrile-coated palm",
      "Breathable seamless liner",
    ],
    safety:
      "Inspect for cuts or contamination before use. Replace immediately if the coating or liner is damaged.",
    usage:
      "Use for dry mechanical handling. Not approved for chemical or electrical protection.",
    manufacturer: "Ansell Industrial Safety",
    reference: "PPE standard PPE-GL-D · Lot PE-0106",
  },
  {
    id: "helmet",
    name: "Safety Helmet",
    category: "PPE",
    art: "helmet",
    image: helmetImage,
    imageAlt: "Industrial safety helmet and protective work equipment",
    imageCredit: "Equipment image · Matthew Moloney / Unsplash",
    stock: 12,
    sku: "PE-0024",
    detail:
      "IS 2925 compliant industrial safety helmet with adjustable 6-point harness. Assigned by your organization.",
    specifications: [
      "IS 2925 compliant",
      "Six-point harness",
      "Adjustable ratchet",
      "Replaceable sweatband",
    ],
    safety:
      "Inspect the shell and harness before every shift. Remove from service after impact or visible damage.",
    usage:
      "Adjust the ratchet for a secure fit and keep the chin strap fastened in designated zones.",
    manufacturer: "3M Personal Safety",
    reference: "PPE helmet standard HS-2925",
  },
  {
    id: "calibrator",
    name: "Precision Calibrator",
    category: "Instruments",
    art: "meter",
    image: meterImage,
    imageAlt: "Precision electronic calibration instrument",
    imageCredit: "Equipment image · Nekhil R / Unsplash",
    stock: 2,
    sku: "IN-0096",
    detail:
      "High-precision process calibration instrument. Controlled equipment: supervisor approval is required.",
    specifications: [
      "4–20 mA process output",
      "0.02% base accuracy",
      "Isolated measurement",
      "Serialized calibration asset",
    ],
    safety:
      "Authorized technicians only. Confirm circuit isolation and the approved calibration procedure before connection.",
    usage:
      "Use only against the current work order. Record as-found and as-left values before return.",
    manufacturer: "Fluke Calibration",
    reference: "Process calibrator · CAL-PROC-0096",
    restricted: true,
    calibrated: true,
  },
  {
    id: "bits",
    name: "Precision Bit Set",
    category: "Consumables",
    art: "drill",
    image: bitSetImage,
    imageAlt: "Precision screwdriver bit set",
    imageCredit: "Equipment image · Matt Artz / Unsplash",
    stock: 0,
    sku: "CO-0071",
    detail:
      "32-piece precision driver bit set. New stock expected tomorrow morning.",
    specifications: [
      "32 precision bits",
      "Magnetic bit holder",
      "Impact-resistant case",
      "Consumable tool set",
    ],
    safety: "Match the bit to the fastener and discard worn or damaged bits.",
    usage:
      "Select the exact bit profile to prevent cam-out and component damage.",
    manufacturer: "Wiha Tools",
    reference: "Precision bit kit · CO-0071",
  },
]
export const machines = [
  {
    id: "VM-A1-004",
    name: "North Tool Crib",
    location: "Facility A · Ground floor · North production",
    distance: "120 m",
    status: "Online",
    stock: 86,
    lastCommunication: "38 seconds ago",
    issue: "No active issue",
    severity: "Normal",
    maintenance: "Inspection due 18 Oct",
  },
  {
    id: "VM-A1-003",
    name: "Assembly PPE Point",
    location: "Facility A · Main assembly line",
    distance: "240 m",
    status: "Online",
    stock: 62,
    lastCommunication: "1 minute ago",
    issue: "Low glove stock",
    severity: "Warning",
    maintenance: "Operational",
  },
  {
    id: "VM-B1-002",
    name: "Warehouse · Aisle 7",
    location: "Facility B · Loading dock",
    distance: "650 m",
    status: "Offline",
    stock: 38,
    lastCommunication: "27 minutes ago",
    issue: "Controller not responding",
    severity: "Critical",
    maintenance: "Service ticket MNT-208 open",
  },
  {
    id: "VM-A2-004",
    name: "Mezzanine · East Corridor",
    location: "Facility A · Level 1",
    distance: "380 m",
    status: "Offline",
    stock: 54,
    lastCommunication: "12 minutes ago",
    issue: "Network connection unavailable",
    severity: "Warning",
    maintenance: "Remote check requested",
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
    "IOVend-activity.csv",
  )
}

export function exportPDF(events: Event[]) {
  const lines = [
    "IOVend | Operational activity report",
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
  download(new Blob([doc], { type: "application/pdf" }), "IOVend-activity.pdf")
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
