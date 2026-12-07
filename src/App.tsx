import { useEffect, useRef, useState } from "react"
import type { FormEvent, ReactNode } from "react"
import {
  Badge,
  Button,
  EmptyState,
  Field,
  Icon,
  IconButton,
  PageTitle,
  SectionTitle,
  Segments,
  Toggle,
} from "./components/ui"
import EquipmentArt from "./components/EquipmentArt"
import {
  exportCSV,
  exportPDF,
  itemById,
  items,
  loadStore,
  machines,
  users,
} from "./data"
import type { Approval, Event, Holding, Item, Store, Task, User } from "./data"
import officialLogo from "./imports/iovend-official-logo.png"
import onboardingHero from "./imports/iovend-onboarding-hero.webp"

interface ItemSheet {
  type: "item"
  item: Item
}
interface MachineSheet {
  type: "machine"
  machineId: string
}
interface AccessSheet {
  type: "access"
  ids: string[]
  stage: number
  machineId: string
}
interface ReturnSheet {
  type: "return"
  holding: Holding
  stage: number
}
interface ApprovalSheet {
  type: "approval"
  approval: Approval
}
interface TaskSheet {
  type: "task"
  task: Task
  stage: number
}
interface EventSheet {
  type: "event"
  event: Event
}
interface SettingsSheet {
  type: "settings"
  section: string
}
interface TechnicalSheet {
  type: "technical"
  item: Item
}
interface InventorySheet {
  type: "inventory"
  item: Item
}
interface ProblemSheet {
  type: "problem"
  item?: Item
}
interface RestockSheet {
  type: "restock-confirm" | "restock-detail"
  taskId: string
  action?: "mark" | "reverse"
}
interface PersonSheet {
  type: "person"
  personId: string
}
interface AccessRequestSheet {
  type: "access-request"
  requestId: string
}
type Sheet = ItemSheet | MachineSheet | AccessSheet | ReturnSheet | ApprovalSheet | TaskSheet | EventSheet | SettingsSheet | ProblemSheet | RestockSheet | PersonSheet | AccessRequestSheet | {
  type: "pick" | "notifications" | "requests" | "forgot" | "biometric"
} | TechnicalSheet | InventorySheet | null

const employeeNav = [
  { id: "home", icon: "home", label: "Home" },
  { id: "find", icon: "search", label: "Find" },
  { id: "equipment", icon: "tools", label: "Equipment" },
  { id: "activity", icon: "activity", label: "Activity" },
  { id: "pick", icon: "list", label: "Pick List" },
]
const adminNav = [
  { id: "home", icon: "grid", label: "Overview" },
  { id: "approvals", icon: "shield", label: "Approvals" },
  { id: "machines", icon: "machine", label: "Machines" },
  { id: "inventory", icon: "box", label: "Inventory" },
  { id: "more", icon: "more", label: "More" },
]

interface RestockTaskData {
  id: string
  item: string
  quantity: number
  assigned: string
  status: "Suggested" | "Approved" | "In progress"
  record: string
  restocked: boolean
  activity: { text: string; meta: string }[]
}

const initialRestockTasks: RestockTaskData[] = [
  {
    id: "b099",
    item: "Nitrile Coated Work Gloves",
    quantity: 12,
    assigned: "Bob Kamble",
    status: "Approved",
    record: "12 units by Super Admin · Today 14:18",
    restocked: true,
    activity: [
      {
        text: "12 units restocked",
        meta: "Super Admin · Today 14:18 · Resulting stock 16",
      },
    ],
  },
  {
    id: "8bc8",
    item: "Insulated Pliers 200mm",
    quantity: 22,
    assigned: "Marek Dolan",
    status: "Approved",
    record: "Not restocked yet",
    restocked: false,
    activity: [],
  },
  {
    id: "bc20",
    item: "MCB 16A C-Curve",
    quantity: 8,
    assigned: "Priya Nair",
    status: "In progress",
    record: "Not restocked yet",
    restocked: false,
    activity: [],
  },
  {
    id: "b4a2",
    item: "Hex Nut M8 (200)",
    quantity: 24,
    assigned: "Bob Kamble",
    status: "Suggested",
    record: "Not restocked yet",
    restocked: false,
    activity: [],
  },
  {
    id: "24f4",
    item: "Unnamed item",
    quantity: 12,
    assigned: "",
    status: "Suggested",
    record: "Not restocked yet",
    restocked: false,
    activity: [],
  },
  {
    id: "7724",
    item: "Unnamed item",
    quantity: 8,
    assigned: "",
    status: "Suggested",
    record: "Not restocked yet",
    restocked: false,
    activity: [],
  },
]
const auditorNav = [
  { id: "home", icon: "grid", label: "Overview" },
  { id: "audit", icon: "search", label: "Audit" },
  { id: "reports", icon: "report", label: "Reports" },
  { id: "activity", icon: "activity", label: "Activity" },
  { id: "profile", icon: "user", label: "Profile" },
]
const restockerNav = [
  { id: "home", icon: "home", label: "Home" },
  { id: "tasks", icon: "list", label: "Tasks" },
  { id: "inventory", icon: "box", label: "Inventory" },
  { id: "activity", icon: "activity", label: "Activity" },
  { id: "profile", icon: "user", label: "Profile" },
]

function getSession() {
  try {
    return (
      users.find((u) => u.rfid === sessionStorage.getItem("iov-user")) || null
    )
  } catch {
    return null
  }
}

function Brand({ light = false }: { light?: boolean }) {
  return (
    <div className={`brand ${light ? "brand-light" : ""}`}>
      <img
        src={officialLogo}
        alt="IOVend — Smart Dispensing, Industrial Strength"
      />
    </div>
  )
}

function ItemImage({
  item,
  className = "",
}: {
  item: Item
  className?: string
}) {
  return (
    <img
      className={`item-image ${className}`}
      src={item.image}
      alt={item.imageAlt}
    />
  )
}

export default function App() {
  const [user, setUser] = useState<User | null>(getSession)
  const [splash, setSplash] = useState(!user)
  const [entry, setEntry] = useState<"welcome" | "sign-in">("welcome")
  const [store, setStore] = useState<Store>(loadStore)
  const [page, setPage] = useState(
    () => window.location.hash.slice(1) || "home",
  )
  const [sheet, setSheet] = useState<Sheet>(null)
  const [toast, setToast] = useState("")
  const [online, setOnline] = useState(navigator.onLine)
  const [manualOffline, setManualOffline] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All")
  const [equipmentTab, setEquipmentTab] = useState("With you")
  const [activityFilter, setActivityFilter] = useState("All")
  const [approvalFilter, setApprovalFilter] = useState("Pending")
  const [availableOnly, setAvailableOnly] = useState(false)
  const [facility, setFacility] = useState("All facilities")
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [condition, setCondition] = useState("Good")
  const [selectedMachine, setSelectedMachine] = useState(machines[0].id)
  const [reason, setReason] = useState("")
  const [quantity, setQuantity] = useState("")
  const [discrepancy, setDiscrepancy] = useState("")
  const [pickListName, setPickListName] = useState("Morning maintenance")
  const [handoffMethod, setHandoffMethod] = useState("QR code")
  const [profilePhoto, setProfilePhoto] = useState("")
  const [problemNote, setProblemNote] = useState("")
  const [problemType, setProblemType] = useState("Equipment issue")
  const [problemTitle, setProblemTitle] = useState("")
  const [restockFilter, setRestockFilter] = useState("Suggested")
  const [restockTasks, setRestockTasks] = useState(initialRestockTasks)
  const [peopleView, setPeopleView] = useState("Users")
  const [referenceView, setReferenceView] = useState("Suppliers")
  const [notificationPrefs, setNotificationPrefs] = useState({
    returns: true,
    reservations: true,
    operations: true,
  })
  const [reducedMotion, setReducedMotion] = useState(false)
  const [reportPeriod, setReportPeriod] = useState("Daily")
  const [alertsRead, setAlertsRead] = useState(false)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const offline = !online || manualOffline
  const employee = user?.role === "Employee" || user?.role === "Kiosk Employee"
  const isAdmin = user?.role === "Company Admin"
  const isAuditor = user?.role === "Auditor"
  const isRestocker = user?.role === "Restocker"
  const desktopOnly =
    user?.role === "Super Admin" || user?.role === "Maintenance"
  const nav = employee
    ? employeeNav
    : isAdmin
      ? adminNav
      : isAuditor
        ? auditorNav
        : isRestocker
          ? restockerNav
          : [employeeNav[0], employeeNav[4]]
  const owns = (record: { userId?: string }) =>
    (record.userId || "RFID-EMP-001") === user?.rfid
  const myHoldings = store.holdings.filter(owns)
  const myPicks = store.pickList.filter(owns)
  const current = myHoldings.filter((h) => h.state === "Current")
  const reserved = myHoldings.filter((h) => h.state === "Reserved")
  const readyToCollect = reserved.filter((h) => h.due.startsWith("Approved"))
  const plannedReservations = reserved.filter(
    (h) => !h.due.startsWith("Approved"),
  )
  const due = current.filter((h) => h.due.startsWith("Today"))
  const pending = store.approvals.filter((a) => a.status === "Pending")
  const myApprovals = store.approvals.filter((a) => a.name === user?.name)
  const approvedRequests = myApprovals.filter((a) => a.status === "Approved")
  const pendingRequests = myApprovals.filter((a) => a.status === "Pending")
  const requiresAdditionalRequest = (item: Item) =>
    Boolean(item.restricted || item.stock === 0)
  const authorizedFor = (item: Item) =>
    !requiresAdditionalRequest(item) ||
    store.approvals.some(
      (a) =>
        a.name === user?.name &&
        a.itemId === item.id &&
        a.status === "Approved",
    )
  const personalEvents = store.events.filter((e) => e.user === user?.name)
  const roleEvents = employee || isRestocker ? personalEvents : store.events
  const visibleEvents = roleEvents.filter(
    (e) =>
      (activityFilter === "All" || `${e.kind}s` === activityFilter) &&
      (!query ||
        `${itemById(e.itemId).name} ${e.id} ${e.machine} ${e.user}`
          .toLowerCase()
          .includes(query.toLowerCase())),
  )

  useEffect(() => {
    if (!user) return
    const followRoute = () => {
      const route = window.location.hash.slice(1)
      const destination =
        nav.some((tab) => tab.id === route) ||
        route === "profile" ||
        (isAdmin &&
          [
            "places",
            "reports",
            "items",
            "replenishment",
            "people",
            "reference",
          ].includes(route))
          ? route
          : "home"
      setPage(destination)
      setSheet(null)
      setQuery("")
      document
        .querySelector(".app-scroll")
        ?.scrollTo({ top: 0, behavior: "instant" })
    }
    followRoute()
    window.addEventListener("hashchange", followRoute)
    return () => window.removeEventListener("hashchange", followRoute)
  }, [user?.rfid])

  useEffect(() => {
    const timer = setTimeout(() => setSplash(false), 1100)
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem("iov-workspace-v1", JSON.stringify(store))
    } catch {
      /* Session state remains available if persistence is blocked. */
    }
  }, [store])
  useEffect(() => {
    const handleOnline = () => {
      setOnline(true)
      setSyncing(true)
      setTimeout(() => setSyncing(false), 1800)
    }
    const handleOffline = () => setOnline(false)
    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)
    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", reducedMotion)
    return () => document.documentElement.classList.remove("reduce-motion")
  }, [reducedMotion])
  useEffect(() => {
    if (!sheet) return
    const previous = document.activeElement as HTMLElement | null
    const modal = document.querySelector<HTMLElement>(".sheet")
    const focusable = () =>
      Array.from(
        modal?.querySelectorAll<HTMLElement>(
          'button:not(:disabled),input,select,textarea,[tabindex="0"]',
        ) || [],
      )
    focusable()[0]?.focus()
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSheet(null)
      if (event.key === "Tab") {
        const controls = focusable()
        const first = controls[0],
          last = controls[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }
    document.addEventListener("keydown", key)
    return () => {
      document.removeEventListener("keydown", key)
      previous?.focus()
    }
  }, [sheet?.type])

  function notify(text: string) {
    setToast(text)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(""), 3800)
  }
  function navigate(next: string) {
    window.location.hash = next
    setPage(next)
    setQuery("")
    setActivityFilter("All")
    setFiltersOpen(false)
    document
      .querySelector(".app-scroll")
      ?.scrollTo({ top: 0, behavior: "instant" })
  }
  function requireOnline() {
    if (offline) {
      notify("You’re offline. Reconnect to complete this action.")
      return false
    }
    return true
  }
  function signIn(next: User) {
    window.history.replaceState(null, "", "#home")
    setUser(next)
    setPage("home")
    setSplash(true)
    try {
      sessionStorage.setItem("iov-user", next.rfid)
    } catch {
      /* The current session still works without storage. */
    }
    setTimeout(() => {
      setSplash(false)
      setSheet({ type: "biometric" })
    }, 1000)
  }
  function signOut() {
    window.history.replaceState(null, "", "#sign-in")
    try {
      sessionStorage.removeItem("iov-user")
    } catch {
      /* Clear the in-memory session as well. */
    }
    setUser(null)
    setEntry("sign-in")
    setSheet(null)
    setPage("home")
    setManualOffline(false)
  }
  function newEvent(
    kind: Event["kind"],
    itemId: string,
    machine: string,
    outcome: string,
  ): Event {
    return {
      id: `TX-${Date.now().toString().slice(-7)}`,
      kind,
      itemId,
      machine,
      outcome,
      time: "Today · Just now",
      user: user!.name,
    }
  }
  function addPick(item: Item) {
    if (!employee || !authorizedFor(item) || !item.stock) return
    const existing = myPicks.find((p) => p.itemId === item.id)
    if (existing && existing.quantity >= item.stock) {
      notify("You’ve reached the available quantity.")
      return
    }
    setStore((s) => ({
      ...s,
      pickList: existing
        ? s.pickList.map((p) =>
            owns(p) && p.itemId === item.id
              ? { ...p, quantity: p.quantity + 1 }
              : p,
          )
        : [...s.pickList, { itemId: item.id, quantity: 1, userId: user!.rfid }],
    }))
    notify(`${item.name} added to your pick list`)
    setSheet(null)
  }
  function reservePicks() {
    if (!employee || !myPicks.length || !requireOnline()) return
    const chosen = machines.find((m) => m.id === selectedMachine)!
    if (chosen.status !== "Online") return
    const ids = myPicks.map((p) => p.itemId)
    const until = new Date(Date.now() + 30 * 60000).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
    const holdings: Holding[] = myPicks.flatMap((p) =>
      Array.from({ length: p.quantity }, (_, i) => ({
        id: `H-${Date.now()}-${p.itemId}-${i}`,
        itemId: p.itemId,
        state: "Reserved",
        due: `Until ${until} today`,
        machine: selectedMachine,
        userId: user!.rfid,
      })),
    )
    setStore((s) => ({
      ...s,
      holdings: [...s.holdings, ...holdings],
      pickList: s.pickList.filter((p) => !owns(p)),
      events: [
        ...ids.map((id) =>
          newEvent(
            "Reservation",
            id,
            selectedMachine,
            "Reserved for 30 minutes",
          ),
        ),
        ...s.events,
      ],
    }))
    setSheet({
      type: "access",
      ids: holdings.map((h) => h.id),
      stage: 0,
      machineId: selectedMachine,
    })
  }
  function confirmPick(ids: string[], machineId: string) {
    if (!employee || !requireOnline()) return
    const records = store.holdings.filter(
      (h) => ids.includes(h.id) && owns(h) && h.state === "Reserved",
    )
    setStore((s) => ({
      ...s,
      holdings: s.holdings.map((h) =>
        records.some((r) => r.id === h.id)
          ? {
              ...h,
              state: "Current",
              due:
                h.itemId === "gloves"
                  ? "Consumable · No return needed"
                  : "Tomorrow, 14:00",
            }
          : h,
      ),
      events: [
        ...records.map((h) =>
          newEvent("Pick", h.itemId, machineId, "Kiosk pickup confirmed"),
        ),
        ...s.events,
      ],
    }))
    setSheet(null)
    navigate("equipment")
    setEquipmentTab("With you")
    notify("Kiosk pickup confirmed. Your equipment is up to date.")
  }
  function confirmReturn(holding: Holding) {
    if (!employee || !owns(holding) || !requireOnline()) return
    setStore((s) => ({
      ...s,
      holdings: s.holdings.map((h) =>
        h.id === holding.id
          ? {
              ...h,
              state: "Returned",
              condition,
              machine: selectedMachine,
              due: "Returned today",
            }
          : h,
      ),
      events: [
        newEvent(
          "Return",
          holding.itemId,
          selectedMachine,
          condition === "Good"
            ? "Good condition"
            : `${condition} · Inspection required`,
        ),
        ...s.events,
      ],
    }))
    setSheet(null)
    notify(
      condition === "Good"
        ? "Return recorded. Thank you for keeping things moving."
        : "Return recorded. Equipment has been flagged for inspection.",
    )
  }
  function decideApproval(approval: Approval, status: Approval["status"]) {
    if (!isAdmin || !requireOnline()) return
    if (status === "Rejected" && reason.trim().length < 5) {
      notify("Add a short reason before rejecting this request.")
      return
    }
    setStore((s) => {
      const requester = users.find((entry) => entry.name === approval.name)
      const alreadyReady = s.holdings.some(
        (holding) =>
          holding.userId === requester?.rfid &&
          holding.itemId === approval.itemId &&
          holding.state === "Reserved",
      )
      const readyHolding: Holding | null =
        status === "Approved" && requester && !alreadyReady
          ? {
              id: `H-${Date.now()}-${approval.itemId}`,
              itemId: approval.itemId,
              state: "Reserved",
              due: "Approved · Ready for collection",
              machine: machines[0].id,
              userId: requester.rfid,
            }
          : null
      return {
        ...s,
        approvals: s.approvals.map((a) =>
          a.id === approval.id
            ? {
                ...a,
                status,
                reason: status === "Rejected" ? reason : a.reason,
              }
            : a,
        ),
        holdings: readyHolding ? [readyHolding, ...s.holdings] : s.holdings,
        events: [
          newEvent("Approval", approval.itemId, machines[0].id, status),
          ...s.events,
        ],
      }
    })
    setSheet(null)
    setReason("")
    notify(`Request ${status.toLowerCase()}. The requester will be notified.`)
  }
  function completeTask(task: Task) {
    if (!isRestocker || !requireOnline()) return
    const count = Number(quantity)
    if (!quantity || !Number.isInteger(count) || count < 0 || count > 1000) {
      notify("Enter a valid replenishment quantity.")
      return
    }
    if (count !== task.target - task.current && discrepancy.trim().length < 5) {
      notify("Explain the quantity discrepancy before completing.")
      return
    }
    setStore((s) => ({
      ...s,
      tasks: s.tasks.map((t) =>
        t.id === task.id
          ? {
              ...t,
              status: "Complete",
              current: t.current + count,
              discrepancy: discrepancy || undefined,
            }
          : t,
      ),
      events: [
        newEvent(
          "Restock",
          task.itemId,
          task.machine,
          `${count} units replenished${
            discrepancy ? " · Discrepancy reported" : ""
          }`,
        ),
        ...s.events,
      ],
    }))
    setSheet(null)
    setQuantity("")
    setDiscrepancy("")
    notify("Replenishment verified and recorded.")
  }
  function startReturn(holding: Holding) {
    setSelectedMachine(holding.machine)
    setCondition("Good")
    setSheet({ type: "return", holding, stage: 0 })
  }
  function openApproval(approval: Approval) {
    setReason("")
    setSheet({ type: "approval", approval })
  }
  function machineList() {
    const filtered = machines.filter(
      (m) =>
        (facility === "All facilities" || m.location.startsWith(facility)) &&
        (!query ||
          `${m.name} ${m.id} ${m.location}`
            .toLowerCase()
            .includes(query.toLowerCase())),
    )
    return (
      <div className="machine-list">
        {filtered.map((machine) => (
          <button
            key={machine.id}
            className={`machine-row machine-${machine.status.toLowerCase()}`}
            onClick={() => setSheet({ type: "machine", machineId: machine.id })}
          >
            <div className="machine-thumb">
              <EquipmentArt type="machine" />
            </div>
            <div className="row-main">
              <h3>{machine.name}</h3>
              <p>{machine.location}</p>
              <span className="micro">
                {machine.id} · Last seen {machine.lastCommunication}
              </span>
              {isAdmin && machine.issue !== "No active issue" && (
                <span className="machine-issue">
                  <Icon name="alert" />
                  {machine.issue}
                </span>
              )}
            </div>
            <div className="row-end">
              <span
                className={`small-status ${
                  machine.status === "Online"
                    ? "is-online"
                    : machine.status === "Maintenance"
                      ? "is-maintenance"
                      : machine.status === "Fault"
                        ? "is-fault"
                        : "is-offline"
                }`}
              >
                <span />
                {machine.status}
              </span>
              <Icon name="chevron" />
            </div>
          </button>
        ))}
        {!filtered.length && (
          <EmptyState
            title="No machines found"
            text="Try a different search or facility."
          />
        )}
      </div>
    )
  }
  function eventList(events: Event[]) {
    return (
      <div className="timeline">
        {events.map((event) => (
          <button
            key={event.id}
            className="timeline-row"
            onClick={() => setSheet({ type: "event", event })}
          >
            <div
              className={`timeline-icon timeline-product event-${event.kind.toLowerCase()}`}
            >
              <ItemImage item={itemById(event.itemId)} />
            </div>
            <div className="row-main">
              <div className="event-label">
                {event.kind === "Pick"
                  ? "Equipment picked up"
                  : event.kind === "Return"
                    ? "Equipment returned"
                    : event.kind === "Reservation"
                      ? "Reservation created"
                      : event.kind === "Approval"
                        ? "Approval reviewed"
                        : "Stock replenished"}
              </div>
              <h3>{itemById(event.itemId).name}</h3>
              <p>
                {event.machine} · {event.time}
              </p>
              <span className="event-outcome">{event.outcome}</span>
            </div>
            <Icon name="chevron" />
          </button>
        ))}
        {!events.length && (
          <EmptyState
            icon="activity"
            title="No activity here yet"
            text="Your completed operations will appear in this timeline."
          />
        )}
      </div>
    )
  }
  function approvalList() {
    const filtered = store.approvals.filter(
      (a) => approvalFilter === "All" || a.status === approvalFilter,
    )
    return (
      <div className="stack">
        {filtered.map((approval) => (
          <button
            key={approval.id}
            className="approval-card surface"
            onClick={() => openApproval(approval)}
          >
            <div className="card-top">
              <Badge
                tone={
                  approval.status === "Pending"
                    ? "warning"
                    : approval.status === "Approved"
                      ? "success"
                      : approval.status === "Rejected"
                        ? "danger"
                        : "blue"
                }
              >
                {approval.status}
              </Badge>
              <span className="micro">{approval.time}</span>
            </div>
            <h3>{itemById(approval.itemId).name}</h3>
            <p className="approval-person">
              <Icon name="user" />
              {approval.name} · Mechanical Engineering
            </p>
            <div className="approval-bottom">
              <span>{approval.id} · Access request</span>
              <span className="text-action">
                Review
                <Icon name="arrow" />
              </span>
            </div>
          </button>
        ))}
        {!filtered.length && (
          <EmptyState
            icon="shield"
            title="You’re all caught up"
            text="There are no requests in this view."
          />
        )}
      </div>
    )
  }

  function employeeHome() {
    return (
      <>
        <div className="greeting">
          <div>
            <p>Good morning, {user!.name.split(" ")[0]}</p>
            <h1>
              Ready for your shift<span>?</span>
            </h1>
          </div>
          <span className="shift-chip">
            <span />
            On shift
          </span>
        </div>
        {!!due.length && (
          <section className="return-due-card">
            <div className="return-due-heading">
              <div>
                <span className="return-due-clock">
                  <Icon name="clock" />
                </span>
                <h3>Return due today</h3>
              </div>
              <span className="return-due-time">14:00</span>
            </div>
            <div className="return-due-item">
              <div className="return-due-thumb">
                <ItemImage item={itemById("wrench")} />
              </div>
              <div>
                <strong>Digital Torque Wrench</strong>
                <span>TL-0241 · VM-A1-004</span>
              </div>
            </div>
            <button
              className="return-due-action"
              onClick={() => {
                navigate("equipment")
                setEquipmentTab("Due")
              }}
            >
              Prepare return
              <Icon name="arrow" />
            </button>
          </section>
        )}
        <section className="employee-overview">
          <div className="overview-heading">
            <div>
              <h2>Your workday</h2>
              <p>Equipment, access, and next actions.</p>
            </div>
            <Button variant="secondary" onClick={() => navigate("find")}>
              Find equipment
              <Icon name="arrow" />
            </Button>
          </div>
          <div className="employee-machine-context">
            <span>
              <Icon name="machine" />
            </span>
            <div>
              <strong>North Tool Crib</strong>
              <small>
                <Icon name="location" />
                Facility A · Ground floor
              </small>
            </div>
          </div>
          <div className="employee-focus">
            <button
              className="employee-held-primary"
              onClick={() => {
                navigate("equipment")
                setEquipmentTab("With you")
              }}
            >
              <span className="held-icon">
                <Icon name="tools" />
              </span>
              <strong>{current.length} Currently held</strong>
              <Icon name="chevron" />
            </button>
            <div className="employee-supporting-metrics">
              <button onClick={() => setSheet({ type: "requests" })}>
                <strong>{myApprovals.length}</strong>
                <span>Requests</span>
              </button>
              <button
                onClick={() => {
                  navigate("equipment")
                  setEquipmentTab("Reserved")
                }}
              >
                <strong>{approvedRequests.length}</strong>
                <span>Approved</span>
              </button>
              <button
                onClick={() => {
                  navigate("equipment")
                  setEquipmentTab("Due")
                }}
              >
                <strong>{due.length}</strong>
                <span>Due today</span>
              </button>
            </div>
          </div>
        </section>
        <section className="employee-actions">
          <button onClick={() => setSheet({ type: "requests" })}>
            <span className="action-icon action-info">
              <Icon name="list" />
            </span>
            <div>
              <strong>Review requests</strong>
              <span>Reservations, Additional Requests, and decisions</span>
            </div>
            <Icon name="chevron" />
          </button>
          <button
            onClick={() => {
              setProblemNote("")
              setSheet({ type: "problem" })
            }}
          >
            <span className="action-icon action-info">
              <Icon name="help" />
            </span>
            <div>
              <strong>Report a problem</strong>
              <span>Flag equipment, access, or kiosk issues</span>
            </div>
            <Icon name="chevron" />
          </button>
        </section>
        <section className="home-section">
          <SectionTitle action="View list" onAction={() => navigate("pick")}>
            Your next job, ready.
          </SectionTitle>
          <button className="pick-card" onClick={() => navigate("pick")}>
            <div className="pick-card-copy">
              <span className="eyebrow">YOUR PICK LIST</span>
              <h3>
                Less searching.
                <br />
                More doing.
              </h3>
              <p>
                {myPicks.length
                  ? `${myPicks.reduce((n, p) => n + p.quantity, 0)} items ready to reserve`
                  : "Build a list for your next task"}
              </p>
              <span className="pick-card-link">
                {myPicks.length ? "Review your list" : "Start your list"}
                <Icon name="arrow" />
              </span>
            </div>
            <ItemImage item={itemById("drill")} />
          </button>
        </section>
        <section className="home-section">
          <SectionTitle
            action={reserved.length ? "View equipment" : "Find equipment"}
            onAction={() => {
              if (reserved.length) {
                navigate("equipment")
                setEquipmentTab("Reserved")
              } else {
                navigate("find")
              }
            }}
          >
            Ready to collect
          </SectionTitle>
          {reserved.length ? (
            <button
              className="ready-collection surface"
              onClick={() =>
                setSheet({
                  type: "access",
                  ids: reserved.map((holding) => holding.id),
                  stage: 0,
                  machineId: reserved[0].machine,
                })
              }
            >
              <div className="holding-art">
                <ItemImage item={itemById(reserved[0].itemId)} />
              </div>
              <div className="row-main">
                <Badge tone="blue">Ready for collection</Badge>
                <h3>{itemById(reserved[0].itemId).name}</h3>
                <p>Nearby vending machine · {reserved[0].due}</p>
              </div>
              <Icon name="arrow" />
            </button>
          ) : (
            <div className="collection-empty">
              <Icon name="check" />
              <div>
                <h3>No equipment waiting</h3>
                <p>Your next reservation will appear here.</p>
              </div>
            </div>
          )}
        </section>
        <section className="home-section">
          <SectionTitle action="View all" onAction={() => navigate("activity")}>
            Recently, at a glance
          </SectionTitle>
          {eventList(personalEvents.slice(0, 2))}
        </section>
        <div className="footer-note">
          <Icon name="shield" />
          <span>Authorized access. Accountable operations.</span>
        </div>
      </>
    )
  }

  function findPage() {
    const found = items.filter(
      (item) =>
        (category === "All" || item.category === category) &&
        (!availableOnly || item.stock > 0) &&
        (!query ||
          `${item.name} ${item.sku} ${item.category}`
            .toLowerCase()
            .includes(query.toLowerCase())) &&
        facility !== "Facility B",
    )
    return (
      <>
        <PageTitle
          title="Find equipment"
          subtitle="The right equipment. At the right location."
          eyebrow="SET UP FOR YOUR NEXT TASK"
        />
        <Search
          value={query}
          onChange={setQuery}
          placeholder="Search tools, PPE, instruments…"
          onFilter={() => setFiltersOpen(!filtersOpen)}
        />
        {filtersOpen && (
          <div className="filter-panel surface">
            <label>
              Facility
              <select
                value={facility}
                onChange={(e) => setFacility(e.target.value)}
              >
                <option>All facilities</option>
                <option>Facility A</option>
                <option>Facility B</option>
              </select>
            </label>
            <div className="settings-row">
              <span>Available equipment only</span>
              <Toggle
                label="Available equipment only"
                checked={availableOnly}
                onChange={() => setAvailableOnly(!availableOnly)}
              />
            </div>
          </div>
        )}
        <>
          <div className="category-tabs">
            {["All", "Tools", "PPE", "Instruments", "Consumables"].map((c) => (
              <button
                className={category === c ? "active" : ""}
                key={c}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="result-heading">
            <span>{found.length} items in your workspace</span>
            <span>Facility A</span>
          </div>
          <div className="equipment-grid">
            {found.map((item) => (
              <button
                className={`catalog-card ${
                  myHoldings.some((holding) => holding.itemId === item.id)
                    ? "assigned-item"
                    : "unassigned-item"
                }`}
                key={item.id}
                onClick={() => {
                  setReason("")
                  setSheet({ type: "item", item })
                }}
              >
                <div className={`catalog-art art-${item.art}`}>
                  <ItemImage item={item} />
                  {item.restricted && (
                    <span className="restricted-art">
                      <Icon name="lock" />
                    </span>
                  )}
                </div>
                <div className="catalog-info">
                  <span className="micro">
                    {myHoldings.some((holding) => holding.itemId === item.id)
                      ? `Assigned to you · ${item.category}`
                      : `Not assigned · ${item.category}`}
                  </span>
                  <h3>{item.name}</h3>
                  <span
                    className={`catalog-status ${
                      item.restricted
                        ? "restricted"
                        : !item.stock
                          ? "unavailable"
                          : "available"
                    }`}
                  >
                    <Icon
                      name={
                        item.restricted
                          ? "lock"
                          : item.stock
                            ? "check"
                            : "alert"
                      }
                    />
                    {item.restricted
                      ? "Approval required"
                      : item.stock
                        ? `${item.stock} available`
                        : "Out of stock"}
                  </span>
                  <div className="catalog-location">
                    <Icon name="location" />
                    Available at this location
                    {item.calibrated && <Icon name="shield" />}
                  </div>
                </div>
              </button>
            ))}
          </div>
          {!found.length && (
            <EmptyState
              icon="search"
              title="No equipment found"
              text="Try another search, category or availability filter."
              action="Clear filters"
              onAction={() => {
                setQuery("")
                setCategory("All")
                setAvailableOnly(false)
                setFacility("All facilities")
              }}
            />
          )}
        </>
      </>
    )
  }

  function pickListPage() {
    return (
      <>
        <PageTitle
          title="Your Pick List"
          subtitle="Name the job, review the equipment, and prepare kiosk access."
        />
        {myPicks.length ? (
          <div className="pick-page">
            <label className="field">
              <span>Pick List name</span>
              <input
                value={pickListName}
                onChange={(event) => setPickListName(event.target.value)}
                placeholder="Example: Morning maintenance"
                maxLength={42}
              />
            </label>
            <div className="pick-items">
              {myPicks.map((pick) => {
                const item = itemById(pick.itemId)
                return (
                  <div className="pick-item" key={pick.itemId}>
                    <div className="small-product-art">
                      <ItemImage item={item} />
                    </div>
                    <div className="row-main">
                      <h3>{item.name}</h3>
                      <p>
                        {item.category} · {item.sku}
                      </p>
                      <div className="quantity-control">
                        <IconButton
                          name="minus"
                          label={`Remove one ${item.name}`}
                          onClick={() =>
                            setStore((currentStore) => ({
                              ...currentStore,
                              pickList: currentStore.pickList.flatMap(
                                (record) =>
                                  owns(record) && record.itemId === pick.itemId
                                    ? record.quantity > 1
                                      ? [
                                          {
                                            ...record,
                                            quantity: record.quantity - 1,
                                          },
                                        ]
                                      : []
                                    : [record],
                              ),
                            }))
                          }
                        />
                        <span>{pick.quantity}</span>
                        <IconButton
                          name="plus"
                          label={`Add one ${item.name}`}
                          disabled={pick.quantity >= item.stock}
                          onClick={() =>
                            setStore((currentStore) => ({
                              ...currentStore,
                              pickList: currentStore.pickList.map((record) =>
                                owns(record) && record.itemId === pick.itemId
                                  ? { ...record, quantity: record.quantity + 1 }
                                  : record,
                              ),
                            }))
                          }
                        />
                      </div>
                    </div>
                    <IconButton
                      name="trash"
                      label={`Remove ${item.name} from list`}
                      onClick={() =>
                        setStore((currentStore) => ({
                          ...currentStore,
                          pickList: currentStore.pickList.filter(
                            (record) =>
                              !(owns(record) && record.itemId === pick.itemId),
                          ),
                        }))
                      }
                    />
                  </div>
                )
              })}
            </div>
            <label className="field">
              <span>Collection machine</span>
              <select
                value={selectedMachine}
                onChange={(event) => setSelectedMachine(event.target.value)}
              >
                {machines.map((machine) => (
                  <option
                    key={machine.id}
                    value={machine.id}
                    disabled={
                      machine.status !== "Online" ||
                      machine.id !== machines[0].id
                    }
                  >
                    {machine.name}
                    {machine.status !== "Online"
                      ? " · Offline"
                      : machine.id !== machines[0].id
                        ? " · Items unavailable here"
                        : ""}
                  </option>
                ))}
              </select>
            </label>
            <div className="pick-page-spacer" />
            <div className="pick-page-action">
              <Button
                disabled={offline || !pickListName.trim()}
                onClick={reservePicks}
              >
                Reserve & prepare access
                <Icon name="arrow" />
              </Button>
            </div>
          </div>
        ) : (
          <EmptyState
            icon="list"
            title="Your Pick List is empty"
            text="Find available equipment and add the items needed for your next task."
            action="Find equipment"
            onAction={() => navigate("find")}
          />
        )}
      </>
    )
  }

  function equipmentPage() {
    const records = myHoldings.filter((h) =>
      equipmentTab === "With you"
        ? h.state === "Current"
        : equipmentTab === "Due"
          ? h.state === "Current" && h.due.startsWith("Today")
          : equipmentTab === "History"
            ? h.state === "Returned"
            : h.state === equipmentTab,
    )
    return (
      <>
        <PageTitle
          title="My equipment"
          subtitle="Everything with you. Everything accounted for."
        />
        <div className="equipment-summary">
          <span className="large-number">{current.length}</span>
          <div>
            <h3>With you right now</h3>
            <p>
              {due.length
                ? `${due.length} item due for return today`
                : "You’re up to date on returns"}
            </p>
          </div>
          <Icon name="tools" />
        </div>
        <div className="category-tabs">
          {["With you", "Assigned", "Reserved", "Due", "History"].map((tab) => (
            <button
              className={equipmentTab === tab ? "active" : ""}
              onClick={() => setEquipmentTab(tab)}
              key={tab}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="holding-list">
          {records.map((holding) => {
            const item = itemById(holding.itemId)
            return (
              <div className="holding-card surface" key={holding.id}>
                <div className="holding-top">
                  <div className="holding-art">
                    <ItemImage item={item} />
                  </div>
                  <div className="row-main">
                    <Badge
                      tone={
                        holding.state === "Reserved"
                          ? "blue"
                          : holding.state === "Returned"
                            ? "success"
                            : "neutral"
                      }
                    >
                      {holding.state === "Current"
                        ? "Checked out"
                        : holding.state}
                    </Badge>
                    <h3>{item.name}</h3>
                    <p>
                      {holding.machine} · {item.sku}
                    </p>
                  </div>
                </div>
                <div
                  className={`holding-due ${
                    holding.due.startsWith("Today") ? "due-today" : ""
                  }`}
                >
                  <Icon
                    name={holding.state === "Assigned" ? "shield" : "clock"}
                  />
                  {holding.due}
                </div>
                {holding.state === "Current" && item.id !== "gloves" && (
                  <Button
                    variant="secondary"
                    onClick={() => startReturn(holding)}
                  >
                    <Icon name="return" />
                    Prepare return
                    <Icon name="arrow" />
                  </Button>
                )}
                {holding.state === "Reserved" && (
                  <Button
                    variant="secondary"
                    disabled={offline}
                    onClick={() =>
                      setSheet({
                        type: "access",
                        ids: [holding.id],
                        stage: 0,
                        machineId: holding.machine,
                      })
                    }
                  >
                    Prepare machine access
                    <Icon name="arrow" />
                  </Button>
                )}
                {holding.state === "Assigned" && (
                  <p className="micro assigned-note">
                    Organization-managed · Contact your supervisor for changes.
                  </p>
                )}
                {holding.state === "Returned" && (
                  <p className="micro assigned-note">
                    Condition: {holding.condition}
                  </p>
                )}
              </div>
            )
          })}
        </div>
        {!records.length && (
          <EmptyState
            icon={equipmentTab === "Due" ? "check" : "tools"}
            title={
              equipmentTab === "Due"
                ? "All clear on returns"
                : equipmentTab === "With you"
                  ? "Nothing with you just yet"
                  : equipmentTab === "Reserved"
                    ? "No reservations right now"
                    : equipmentTab === "History"
                      ? "Your history starts here"
                      : "No assigned equipment"
            }
            text={
              equipmentTab === "Due"
                ? "You have no equipment due today."
                : "Your equipment will appear here as you use your workspace."
            }
            action="Find equipment"
            onAction={() => navigate("find")}
          />
        )}
      </>
    )
  }

  function activityPage(audit = false) {
    return (
      <>
        <PageTitle
          title={audit ? "Audit trail" : "Your activity"}
          subtitle={
            audit
              ? "Trace every movement. Review every detail."
              : "A clear record of your working day."
          }
          eyebrow={audit ? "EVIDENCE, ALL IN ONE PLACE" : undefined}
        />
        {audit && (
          <Search
            value={query}
            onChange={setQuery}
            placeholder="Search records, equipment, people…"
          />
        )}
        <div className="category-tabs">
          {(audit
            ? [
                "All",
                "Picks",
                "Returns",
                "Reservations",
                "Approvals",
                "Restocks",
              ]
            : ["All", "Picks", "Returns", "Reservations"]
          ).map((filter) => (
            <button
              key={filter}
              className={activityFilter === filter ? "active" : ""}
              onClick={() => setActivityFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
        <div className="result-heading">
          <span>{visibleEvents.length} records</span>
          {audit ? (
            <button
              className="text-action"
              onClick={() => {
                exportCSV(visibleEvents)
                notify("Filtered audit records exported.")
              }}
            >
              Export
              <Icon name="download" />
            </button>
          ) : (
            <span>Latest first</span>
          )}
        </div>
        {eventList(visibleEvents)}
      </>
    )
  }

  function adminHome() {
    const onlineMachines = machines.filter(
      (machine) => machine.status === "Online",
    ).length
    const stockouts = items.filter((item) => item.stock === 0).length
    const replenishmentPending = restockTasks.filter(
      (task) => !task.restocked,
    ).length
    return (
      <>
        <div className="greeting">
          <div>
            <p>Good morning, {user!.name.split(" ")[0]}</p>
            <h1>A clear view ahead.</h1>
          </div>
        </div>
        <section className="admin-attention-focus">
          <div className="admin-attention-heading">
            <div>
              <h2>Needs your attention</h2>
              <p>Oldest approval waiting 42 min</p>
            </div>
            <strong>5</strong>
          </div>
        </section>
        <button className="attention-row" onClick={() => navigate("approvals")}>
          <div className="attention-icon amber">
            <Icon name="shield" />
          </div>
          <div>
            <h3>{pending.length} approvals pending</h3>
            <p>Decisions waiting · Review now</p>
          </div>
          <Icon name="arrow" />
        </button>
        <button className="attention-row" onClick={() => navigate("inventory")}>
          <div className="attention-icon amber">
            <Icon name="box" />
          </div>
          <div>
            <h3>{stockouts} item out of stock</h3>
            <p>Immediate replenishment required</p>
          </div>
          <Icon name="arrow" />
        </button>
        <button className="attention-row" onClick={() => navigate("inventory")}>
          <div className="attention-icon">
            <Icon name="clock" />
          </div>
          <div>
            <h3>1 item near expiry</h3>
            <p>Consumable batch expires within 30 days</p>
          </div>
          <Icon name="arrow" />
        </button>
        <button
          className="attention-row"
          onClick={() => navigate("replenishment")}
        >
          <div className="attention-icon">
            <Icon name="return" />
          </div>
          <div>
            <h3>{replenishmentPending} replenishment tasks to restock</h3>
            <p>Suggested and approved refills</p>
          </div>
          <Icon name="arrow" />
        </button>
        <section className="admin-operational-strip">
          <button onClick={() => navigate("machines")}>
            <span>Machines online</span>
            <strong>
              {onlineMachines} / {machines.length}
            </strong>
            <span className="thin-progress">
              <i
                style={{
                  width: `${(onlineMachines / machines.length) * 100}%`,
                }}
              />
            </span>
          </button>
          <button onClick={() => navigate("inventory")}>
            <span>Stock health</span>
            <strong>86%</strong>
            <span className="thin-progress">
              <i style={{ width: "86%" }} />
            </span>
          </button>
        </section>
        <section className="home-section admin-recent">
          <SectionTitle action="View all" onAction={() => navigate("reports")}>
            Recent activity
          </SectionTitle>
          {store.events.slice(0, 3).map((event) => (
            <button
              className="admin-activity-row"
              key={event.id}
              onClick={() => setSheet({ type: "event", event })}
            >
              <span className="timeline-icon">
                <Icon
                  name={
                    event.kind === "Approval"
                      ? "shield"
                      : event.kind === "Restock"
                        ? "box"
                        : "activity"
                  }
                />
              </span>
              <div>
                <strong>
                  {event.kind === "Approval"
                    ? "Approval completed"
                    : event.kind === "Restock"
                      ? "Restock completed"
                      : `${event.kind} recorded`}
                </strong>
                <span>
                  {itemById(event.itemId).name} · {event.time}
                </span>
              </div>
              <Icon name="chevron" />
            </button>
          ))}
        </section>
        <div className="footer-note">
          <Icon name="lock" />
          Full configuration is available in the desktop workspace.
        </div>
      </>
    )
  }

  function taskList() {
    const activeTasks = store.tasks.filter((t) => t.status !== "Complete")
    const complete = store.tasks.filter((t) => t.status === "Complete").length
    return (
      <>
        <PageTitle
          title="Ready to replenish."
          subtitle={`Good morning, ${user!.name.split(" ")[0]}. Let’s keep your workspace stocked.`}
          eyebrow="YOUR REPLENISHMENT TASKS"
        />
        <div className="task-progress">
          <div>
            <span className="eyebrow">TODAY’S PROGRESS</span>
            <h2>
              {complete}
              <span> / {store.tasks.length} tasks complete</span>
            </h2>
          </div>
          <div className="progress-track">
            <span
              style={{ width: `${(complete / store.tasks.length) * 100}%` }}
            />
          </div>
          <p>
            {activeTasks.length
              ? "A well-stocked workspace is a productive one."
              : "All tasks complete. Your workspace is ready."}
          </p>
        </div>
        <SectionTitle>
          {activeTasks.length ? "Your next tasks" : "Today’s tasks"}
        </SectionTitle>
        <div className="stack">
          {store.tasks.map((task) => (
            <button
              className={`task-card surface ${
                task.status === "Complete" ? "task-complete" : ""
              }`}
              key={task.id}
              onClick={() => {
                setQuantity(String(task.target - task.current))
                setDiscrepancy("")
                setSheet({
                  type: "task",
                  task,
                  stage:
                    task.status === "Complete"
                      ? 2
                      : task.status === "In progress"
                        ? 1
                        : 0,
                })
              }}
            >
              <div className="card-top">
                <Badge
                  tone={
                    task.status === "Complete"
                      ? "success"
                      : task.priority === "High priority"
                        ? "warning"
                        : "neutral"
                  }
                >
                  {task.status === "Complete" ? "Complete" : task.priority}
                </Badge>
                <span className="micro">{task.id}</span>
              </div>
              <div className="task-product">
                <div className="holding-art">
                  <ItemImage item={itemById(task.itemId)} />
                </div>
                <div>
                  <h3>{itemById(task.itemId).name}</h3>
                  <p>{machines.find((m) => m.id === task.machine)?.name}</p>
                  <span className="micro">{task.machine}</span>
                </div>
              </div>
              <div className="task-stock">
                <div>
                  <span>Current stock</span>
                  <strong>{task.current}</strong>
                </div>
                <div>
                  <span>Target stock</span>
                  <strong>{task.target}</strong>
                </div>
                <div>
                  <span>
                    {task.status === "Complete" ? "Status" : "To replenish"}
                  </span>
                  <strong className="replenish-number">
                    {task.status === "Complete" ? (
                      <Icon name="check" />
                    ) : (
                      `+${task.target - task.current}`
                    )}
                  </strong>
                </div>
              </div>
              <span className="task-action">
                {task.status === "Complete"
                  ? "View completed task"
                  : task.status === "In progress"
                    ? "Continue replenishment"
                    : "Start replenishment"}
                <Icon name="arrow" />
              </span>
            </button>
          ))}
        </div>
      </>
    )
  }

  function auditorHome() {
    return (
      <>
        <div className="greeting">
          <div>
            <p>Good morning, {user!.name.split(" ")[0]}</p>
            <h1>Clarity in every record.</h1>
          </div>
        </div>
        <section className="admin-hero audit-hero">
          <span className="hero-eyebrow">YOUR AUDIT WORKSPACE</span>
          <h2>
            Every movement.
            <br />
            Fully traceable.
          </h2>
          <p>Review the evidence behind your operations.</p>
          <Button variant="light" onClick={() => navigate("audit")}>
            Explore audit trail
            <Icon name="arrow" />
          </Button>
        </section>
        <div className="bento-grid">
          <button
            className="stat-card stat-current"
            onClick={() => navigate("audit")}
          >
            <div className="stat-head">
              <Icon name="activity" />
              <Icon name="arrow" />
            </div>
            <div className="stat-number">{store.events.length}</div>
            <h3>Recorded events</h3>
            <p>Across your workspace</p>
          </button>
          <button
            className="stat-card stat-reserved"
            onClick={() => navigate("reports")}
          >
            <div className="stat-head">
              <Icon name="shield" />
              <Icon name="arrow" />
            </div>
            <div className="stat-number">
              {store.events.filter((e) => e.kind === "Approval").length}
            </div>
            <h3>Approval decisions</h3>
            <p>Documented & traceable</p>
          </button>
        </div>
        <section className="home-section">
          <SectionTitle action="View all" onAction={() => navigate("audit")}>
            Latest evidence
          </SectionTitle>
          {eventList(store.events.slice(0, 4))}
        </section>
        <div className="footer-note">
          <Icon name="eye" />
          Read-only access · Operational records are protected.
        </div>
      </>
    )
  }

  function itemsPage(embedded = false) {
    const visibleItems = items.filter(
      (item) =>
        !query ||
        `${item.name} ${item.sku} ${item.category} ${item.manufacturer}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    return (
      <>
        {!embedded && (
          <PageTitle
            title="Catalogue"
            subtitle="Definitions, access policies, and technical identity."
          />
        )}
        <Search
          value={query}
          onChange={setQuery}
          placeholder="Search item, SKU, manufacturer…"
        />
        <div className="items-list">
          {visibleItems.map((item) => (
            <button
              className="item-definition-card"
              key={item.id}
              onClick={() => setSheet({ type: "item", item })}
            >
              <div className="holding-art">
                <ItemImage item={item} />
              </div>
              <div className="row-main">
                <span className="micro">
                  {item.category} · {item.sku}
                </span>
                <h3>{item.name}</h3>
                <p>{item.manufacturer}</p>
                <div className="item-policy">
                  <Badge tone={item.restricted ? "warning" : "success"}>
                    {item.restricted ? "Restricted" : "Standard access"}
                  </Badge>
                  <span>
                    Unit: {item.category === "Consumables" ? "set" : "each"}
                  </span>
                  <span>
                    {item.stock ? "Active item" : "Active · No stock"}
                  </span>
                </div>
              </div>
              <Icon name="chevron" />
            </button>
          ))}
        </div>
      </>
    )
  }

  function placesPage() {
    const places = [
      {
        name: "Facility A · Ground floor",
        context: "North production and main assembly",
        machines: machines.filter((machine) =>
          machine.location.startsWith("Facility A · Ground floor"),
        ),
      },
      {
        name: "Facility A · Level 1",
        context: "Mezzanine and east corridor",
        machines: machines.filter((machine) =>
          machine.location.startsWith("Facility A · Level 1"),
        ),
      },
      {
        name: "Facility B · Loading dock",
        context: "Warehouse and goods movement",
        machines: machines.filter((machine) =>
          machine.location.startsWith("Facility B"),
        ),
      },
    ]
    return (
      <>
        <PageTitle
          title="Places"
          subtitle="Locations, assigned machines, and operating state."
          eyebrow="MACHINE LOCATIONS"
        />
        <div className="places-list">
          {places.map((place) => (
            <section className="place-card" key={place.name}>
              <div className="place-heading">
                <span>
                  <Icon name="location" />
                </span>
                <div>
                  <h2>{place.name}</h2>
                  <p>{place.context}</p>
                </div>
              </div>
              <div className="place-machines">
                {place.machines.map((machine) => (
                  <button
                    key={machine.id}
                    onClick={() =>
                      setSheet({ type: "machine", machineId: machine.id })
                    }
                  >
                    <div>
                      <strong>{machine.name}</strong>
                      <span>{machine.stock}% inventory fill</span>
                    </div>
                    <span
                      className={
                        machine.status === "Online" ? "is-online" : "is-offline"
                      }
                    >
                      {machine.status}
                    </span>
                    <Icon name="chevron" />
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </>
    )
  }

  function inventoryPage() {
    const targetFor = (item: Item) =>
      item.category === "PPE" || item.category === "Consumables" ? 30 : 8
    const filteredItems = items.filter(
      (item) =>
        !query ||
        `${item.name} ${item.sku} ${item.category}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    return (
      <>
        <PageTitle
          title="Inventory"
          subtitle="Stock position, replenishment, and discrepancies."
        />
        <Search
          value={query}
          onChange={setQuery}
          placeholder="Search items, SKU or category…"
        />
        <div className="inventory-summary">
          <div>
            <span>Needs attention</span>
            <strong>3</strong>
          </div>
          <div>
            <span>On loan</span>
            <strong>
              {
                store.holdings.filter((holding) => holding.state === "Current")
                  .length
              }
            </strong>
          </div>
          <div>
            <span>Discrepancies</span>
            <strong>1</strong>
          </div>
        </div>
        <button
          className="inventory-replenishment-row"
          onClick={() => navigate("replenishment")}
        >
          <span className="more-row-icon">
            <Icon name="return" />
          </span>
          <span>
            <strong>Replenishment</strong>
            <small>3 tasks to restock</small>
          </span>
          <Icon name="arrow" />
        </button>
        <div className="inventory-list">
          {filteredItems.map((item) => {
            const target = targetFor(item)
            const critical = item.stock === 0
            const low = !critical && item.stock < Math.ceil(target * 0.35)
            return (
              <button
                className={`inventory-card surface ${
                  critical
                    ? "inventory-critical"
                    : low
                      ? "inventory-low"
                      : "inventory-healthy"
                }`}
                key={item.id}
                onClick={() => setSheet({ type: "inventory", item })}
              >
                <div className="inventory-product">
                  <div className="holding-art">
                    <ItemImage item={item} />
                  </div>
                  <div className="row-main">
                    <h3>{item.name}</h3>
                    <p>{item.sku}</p>
                  </div>
                  <Icon name="chevron" />
                </div>
                <div className="inventory-stock-line">
                  <Badge
                    tone={critical ? "danger" : low ? "warning" : "success"}
                  >
                    {critical
                      ? "Out of stock"
                      : low
                        ? "Under minimum"
                        : "Healthy"}
                  </Badge>
                  <strong>
                    {item.stock} / {target}
                  </strong>
                </div>
                <div className="inventory-progress" aria-hidden="true">
                  <span
                    style={{
                      width: `${Math.min(100, (item.stock / target) * 100)}%`,
                    }}
                  />
                </div>
                <div className="inventory-foot">
                  <span>{item.category}</span>
                  <span>North Tool Crib</span>
                </div>
              </button>
            )
          })}
        </div>
      </>
    )
  }

  function reportsPage() {
    const reportEvents = store.events.filter(
      (e) => reportPeriod !== "Daily" || e.time.startsWith("Today"),
    )
    const picks = reportEvents.filter((e) => e.kind === "Pick").length
    const returns = reportEvents.filter((e) => e.kind === "Return").length
    return (
      <>
        <PageTitle
          title="Operational reports"
          subtitle="The essentials, without the complexity."
          eyebrow="REVIEW. UNDERSTAND. EXPORT."
        />
        <Segments
          options={["Daily", "Weekly", "Monthly"]}
          value={reportPeriod}
          onChange={setReportPeriod}
        />
        <button
          className="report-filter-trigger"
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          <Icon name="filter" />
          <span>All facilities · All departments</span>
          <Icon name={filtersOpen ? "minus" : "plus"} />
        </button>
        {filtersOpen && (
          <div className="filter-panel surface report-filter-panel">
            <label>
              Facility
              <select aria-label="Report facility">
                <option>All facilities</option>
                <option>Facility A</option>
                <option>Facility B</option>
              </select>
            </label>
            <label>
              Department
              <select aria-label="Report department">
                <option>All departments</option>
                <option>Mechanical Engineering</option>
                <option>Assembly</option>
                <option>Inventory & Logistics</option>
              </select>
            </label>
            <label>
              Cost center
              <select aria-label="Report cost center">
                <option>All cost centers</option>
                <option>CC-204 · Operations</option>
                <option>CC-201 · Assembly</option>
              </select>
            </label>
          </div>
        )}
        <div className="report-main">
          <div className="report-heading">
            <span className="eyebrow">WORKSPACE ACTIVITY</span>
            <Badge tone="success">Up to date</Badge>
          </div>
          <h2>
            {reportEvents.length}
            <span>recorded operations</span>
          </h2>
          <p>{reportPeriod} · All facilities</p>
          <div className="report-bars">
            {["Picks", "Returns", "Reservations", "Approvals", "Restocks"].map(
              (kind) => {
                const count = reportEvents.filter(
                  (e) => `${e.kind}s` === kind,
                ).length
                return (
                  <div className="report-bar-row" key={kind}>
                    <span>{kind}</span>
                    <div>
                      <span
                        style={{
                          width: `${Math.max((count / Math.max(reportEvents.length, 1)) * 100, 2)}%`,
                        }}
                      />
                    </div>
                    <strong>{count}</strong>
                  </div>
                )
              },
            )}
          </div>
        </div>
        <div className="bento-grid report-stats">
          <div className="report-stat">
            <Icon name="box" />
            <strong>{picks}</strong>
            <span>Equipment picked up</span>
          </div>
          <div className="report-stat">
            <Icon name="return" />
            <strong>{returns}</strong>
            <span>Equipment returned</span>
          </div>
        </div>
        <section className="home-section report-insights">
          <SectionTitle>Key changes and exceptions</SectionTitle>
          <div className="report-insight">
            <span className="attention-icon">
              <Icon name="activity" />
            </span>
            <div>
              <strong>Returns remain within the expected range</strong>
              <p>
                {returns} completed during this {reportPeriod.toLowerCase()}{" "}
                period.
              </p>
            </div>
          </div>
          <div className="report-insight report-exception">
            <span className="attention-icon amber">
              <Icon name="alert" />
            </span>
            <div>
              <strong>Inventory exception requires review</strong>
              <p>One stockout and one open discrepancy need action.</p>
            </div>
          </div>
        </section>
        <section className="home-section">
          <SectionTitle>Take the details with you</SectionTitle>
          <p className="section-description">
            Export the {reportPeriod.toLowerCase()} summary and its underlying
            records for your team.
          </p>
          <div className="export-actions">
            <Button
              variant="secondary"
              onClick={() => {
                exportPDF(reportEvents)
                notify("Your PDF report has been exported.")
              }}
            >
              <Icon name="report" />
              Export PDF
              <Icon name="download" />
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                exportCSV(reportEvents)
                notify("Your CSV report has been exported.")
              }}
            >
              <Icon name="grid" />
              Export CSV
              <Icon name="download" />
            </Button>
          </div>
        </section>
      </>
    )
  }

  function replenishmentPage() {
    const filtered = restockTasks.filter(
      (task) => task.status === restockFilter,
    )
    return (
      <>
        <PageTitle
          title="Replenishment"
          subtitle="Suggested and approved refill tasks."
        />
        <Segments
          options={["Suggested", "Approved", "In progress"]}
          value={restockFilter}
          onChange={setRestockFilter}
        />
        <div className="restock-list">
          {filtered.map((task) => (
            <article className="restock-card" key={task.id}>
              <button
                className="restock-card-main"
                onClick={() =>
                  setSheet({ type: "restock-detail", taskId: task.id })
                }
              >
                <span className="restock-card-heading">
                  <strong>{task.item}</strong>
                  <b>× {task.quantity}</b>
                </span>
                <span
                  className={`restock-assignee ${
                    task.assigned ? "" : "unassigned"
                  }`}
                >
                  {task.assigned || "Unassigned"}
                </span>
                <span className="restock-record">{task.record}</span>
                <small>#{task.id}</small>
              </button>
              <div className="restock-card-foot">
                <Badge
                  tone={
                    task.status === "Approved"
                      ? "blue"
                      : task.status === "In progress"
                        ? "warning"
                        : "neutral"
                  }
                >
                  {task.status}
                </Badge>
                <button
                  className={task.restocked ? "restock-reverse" : "text-action"}
                  onClick={() =>
                    setSheet({
                      type: "restock-confirm",
                      taskId: task.id,
                      action: task.restocked ? "reverse" : "mark",
                    })
                  }
                >
                  {task.restocked ? "Reverse restock" : "Mark restocked"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </>
    )
  }

  function peoplePage() {
    const people = [
      {
        id: "alice",
        name: "Alice Worker",
        email: "alice@iovend.com",
      },
      {
        id: "bob",
        name: "Bob Supervisor",
        email: "bob@iovend.com",
      },
      {
        id: "demo",
        name: "Demo Worker",
        email: "worker@iovend.com",
      },
    ]
    const requests = [
      {
        id: "access-1",
        name: "Ravi Shah",
        role: "Maintenance Technician",
        access: "All Facility A machines",
      },
      {
        id: "access-2",
        name: "Leena Patel",
        role: "Line Operator",
        access: "North Tool Crib",
      },
    ]
    return (
      <>
        <PageTitle
          title="People & Access"
          subtitle="Review users, credentials, and access requests."
        />
        <Segments
          options={["Users", "Access requests"]}
          value={peopleView}
          onChange={setPeopleView}
        />
        <p className="people-summary">9 active · 0 suspended</p>
        <div className="directory-list">
          {peopleView === "Users"
            ? people.map((person) => (
                <button
                  className="directory-row"
                  key={person.id}
                  onClick={() =>
                    setSheet({ type: "person", personId: person.id })
                  }
                >
                  <span className="directory-avatar">
                    {person.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")}
                  </span>
                  <span className="row-main">
                    <strong>{person.name}</strong>
                    <small>{person.email}</small>
                    <span className="directory-meta">
                      Role not set · Department Not set · Badge · All machines
                    </span>
                  </span>
                  <Badge tone="success">Active</Badge>
                </button>
              ))
            : requests.map((request) => (
                <article className="access-request-row" key={request.id}>
                  <div>
                    <strong>{request.name}</strong>
                    <small>
                      {request.role} · {request.access}
                    </small>
                  </div>
                  <div>
                    <Badge tone="warning">Pending</Badge>
                    <button
                      className="text-action"
                      onClick={() =>
                        setSheet({
                          type: "access-request",
                          requestId: request.id,
                        })
                      }
                    >
                      Review
                    </button>
                  </div>
                </article>
              ))}
        </div>
      </>
    )
  }

  function referencePage() {
    const suppliers = [
      ["3M India", "supply@3m.in"],
      ["Bosch Industrial", "tools.in@bosch.com"],
      ["Honeywell Safety", "safety.in@honeywell.com"],
      ["Legrand Electrical", "care.in@legrand.com"],
      ["Schneider Electric India", "orders@se.com"],
      ["SKF India", "mro@skf.com"],
      ["Stanley Black & Decker", "orders@stanleytools.in"],
    ]
    const costCenters = [
      ["CC-ASSY", "Assembly Line Operations", "Priya Nair"],
      ["CC-QA", "Quality and Safety", "Priya Nair"],
      ["CC-MAINT", "Maintenance - Plant 1", "Marek Dolan"],
      ["CC-QUALITY", "No owner", ""],
    ]
    return (
      <>
        <PageTitle
          title="Suppliers & Cost Centers"
          subtitle="View purchasing and allocation reference data."
        />
        <Segments
          options={["Suppliers", "Cost centers"]}
          value={referenceView}
          onChange={setReferenceView}
        />
        <div className="reference-list">
          {referenceView === "Suppliers"
            ? suppliers.map(([name, email]) => (
                <div className="reference-row" key={name}>
                  <span className="more-row-icon">
                    <Icon name="box" />
                  </span>
                  <span className="row-main">
                    <strong>{name}</strong>
                    <small>{email}</small>
                  </span>
                  <span className="reference-note">Lead time not set</span>
                </div>
              ))
            : costCenters.map(([code, name, owner]) => (
                <div className="reference-row cost-center-row" key={code}>
                  <span className="row-main">
                    <strong>{code}</strong>
                    <small>{name}</small>
                  </span>
                  <span className="reference-note">{owner || "No owner"}</span>
                </div>
              ))}
        </div>
      </>
    )
  }

  function morePage() {
    const rows = [
      {
        icon: "report",
        title: "Reports",
        text: "Daily, weekly, and monthly operations",
        onClick: () => navigate("reports"),
      },
      {
        icon: "box",
        title: "Items",
        text: "Catalogue definitions and access policies",
        onClick: () => navigate("items"),
      },
      {
        icon: "return",
        title: "Replenishment",
        text: "Suggested and approved refill tasks",
        onClick: () => navigate("replenishment"),
      },
      {
        icon: "user",
        title: "People & Access",
        text: "Users, credentials, and access reviews",
        onClick: () => navigate("people"),
      },
      {
        icon: "grid",
        title: "Suppliers & Cost Centers",
        text: "View purchasing reference data",
        onClick: () => navigate("reference"),
      },
    ]

    return (
      <>
        <PageTitle
          title="More"
          subtitle="Reports, catalogue, and administration."
        />
        <div className="more-list">
          {rows.map((row) => (
            <button className="more-row" key={row.title} onClick={row.onClick}>
              <span className="more-row-icon">
                <Icon name={row.icon} />
              </span>
              <span className="row-main">
                <strong>{row.title}</strong>
                <small>{row.text}</small>
              </span>
              <Icon name="chevron" />
            </button>
          ))}
        </div>
      </>
    )
  }

  function profilePage() {
    return (
      <>
        <PageTitle
          title="Your workspace"
          subtitle="A little about you. All in one place."
        />
        <section className="profile-card">
          <div className="profile-avatar">
            {profilePhoto ? (
              <img src={profilePhoto} alt={`${user!.name} profile`} />
            ) : (
              user!.initials
            )}
            <span>
              <Icon name="check" />
            </span>
          </div>
          <h2>{user!.name}</h2>
          <p>{user!.department}</p>
          <Badge tone="blue">{user!.role}</Badge>
          <div className="profile-identities">
            <div>
              <span>{isAdmin ? "ADMIN ID" : "EMPLOYEE ID"}</span>
              <strong>{user!.id}</strong>
            </div>
            <div>
              <span>CREDENTIAL ID</span>
              <strong>{user!.rfid}</strong>
            </div>
          </div>
          <div className="profile-photo-actions">
            <label className="profile-photo-action">
              <input
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (!file) return
                  setProfilePhoto(URL.createObjectURL(file))
                  notify("Profile photo updated.")
                }}
              />
              <Icon name="camera" />
              Change picture
            </label>
            {profilePhoto && (
              <button
                className="remove-photo"
                onClick={() => {
                  setProfilePhoto("")
                  notify("Profile photo removed.")
                }}
              >
                Remove picture
              </button>
            )}
          </div>
        </section>
        <div className="access-status">
          <Icon name="shield" />
          <div>
            <strong>Access active</strong>
            <span>Your workspace permissions are up to date.</span>
          </div>
          <span className="status-dot" />
        </div>
        <section className="profile-details">
          <div>
            <span>Organization</span>
            <strong>IOVend · Facility A</strong>
          </div>
          <div>
            <span>Department</span>
            <strong>{user!.department}</strong>
          </div>
          <div>
            <span>Cost center</span>
            <strong>{user!.costCenter}</strong>
          </div>
          <div>
            <span>Shift</span>
            <strong>{user!.shift}</strong>
          </div>
          <div>
            <span>Role</span>
            <strong>{user!.role}</strong>
          </div>
        </section>
        <section className="profile-settings">
          {[
            {
              icon: "user",
              name: "Account",
              detail: "Identity & workspace details",
            },
            {
              icon: "lock",
              name: "Security",
              detail: "PIN & account protection",
            },
            {
              icon: "bell",
              name: "Notifications",
              detail: "Stay informed, your way",
            },
            {
              icon: "filter",
              name: "Preferences",
              detail: "App & connection settings",
            },
          ].map((row) => (
            <button
              className="settings-link"
              key={row.name}
              onClick={() => setSheet({ type: "settings", section: row.name })}
            >
              <Icon name={row.icon} />
              <div>
                <h3>{row.name}</h3>
                <p>{row.detail}</p>
              </div>
              <Icon name="chevron" />
            </button>
          ))}
          <button
            className="settings-link"
            onClick={() => {
              setProblemType("Equipment issue")
              setSheet({ type: "problem" })
            }}
          >
            <Icon name="help" />
            <div>
              <h3>Help & report a problem</h3>
              <p>Get operational support</p>
            </div>
            <Icon name="chevron" />
          </button>
          <button
            className="settings-link"
            onClick={() => {
              setProblemType("General request / Other")
              setProblemTitle("Management support request")
              setSheet({ type: "problem" })
            }}
          >
            <Icon name="shield" />
            <div>
              <h3>Request management support</h3>
              <p>Send a request to your management team</p>
            </div>
            <Icon name="chevron" />
          </button>
        </section>
        <Button variant="danger" className="sign-out" onClick={signOut}>
          <Icon name="logout" />
          Sign out
        </Button>
        <div className="footer-note">
          IOVend Mobile · Version 1.0
          <br />
          Built for the work ahead.
        </div>
      </>
    )
  }

  function renderPage() {
    if (page === "profile") return profilePage()
    if (desktopOnly)
      return (
        <>
          <PageTitle
            title={`${user!.role} workspace`}
            subtitle="The right workspace for the job."
          />
          <div className="desktop-required">
            <Icon name="lock" />
            <h2>
              Some work needs
              <br />a bigger workspace.
            </h2>
            <p>
              Full {user!.role.toLowerCase()} tools are available in your
              desktop workspace. Mobile configuration is not enabled for this
              role.
            </p>
            <Button variant="secondary" onClick={() => navigate("profile")}>
              View your profile
              <Icon name="arrow" />
            </Button>
          </div>
        </>
      )
    if (page === "home")
      return employee
        ? employeeHome()
        : isAdmin
          ? adminHome()
          : isRestocker
            ? taskList()
            : auditorHome()
    if (page === "find" && employee) return findPage()
    if (page === "pick" && employee) return pickListPage()
    if (page === "tasks" && isRestocker) return taskList()
    if (page === "equipment" && employee) return equipmentPage()
    if (page === "activity") return activityPage(isAuditor)
    if (page === "audit" && isAuditor) return activityPage(true)
    if (page === "approvals" && isAdmin)
      return (
        <>
          <PageTitle
            title="Review approvals"
            subtitle="Keep work moving. Keep access accountable."
          />
          <Segments
            options={["Pending", "Approved", "Rejected", "All"]}
            value={approvalFilter}
            onChange={setApprovalFilter}
          />
          <div className="result-heading">
            <span>
              {approvalFilter === "All"
                ? `${store.approvals.length} total requests`
                : `${store.approvals.filter((approval) => approval.status === approvalFilter).length} ${approvalFilter.toLowerCase()} requests`}
            </span>
          </div>
          {approvalList()}
        </>
      )
    if (page === "machines" && isAdmin)
      return (
        <>
          <PageTitle
            title="Machine health"
            subtitle="Availability, issues, and assigned locations."
          />
          <button className="location-route" onClick={() => navigate("places")}>
            <Icon name="location" />
            <span>
              <strong>Locations</strong>
              <small>View places and assigned machines</small>
            </span>
            <Icon name="chevron" />
          </button>
          <Search
            value={query}
            onChange={setQuery}
            placeholder="Search machines, locations…"
          />
          <div className="machine-summary">
            <span>
              <span className="status-dot" />
              {machines.filter((machine) => machine.status === "Online").length}{" "}
              online
            </span>
            <span>
              <Icon name="offline" />
              {
                machines.filter((machine) => machine.status === "Offline")
                  .length
              }{" "}
              offline
            </span>
            <span>{machines.length} total</span>
          </div>
          {machineList()}
        </>
      )
    if (page === "places" && isAdmin) return placesPage()
    if (page === "items" && isAdmin) return itemsPage()
    if (page === "inventory" && (isAdmin || isRestocker)) return inventoryPage()
    if (page === "reports" && (isAdmin || isAuditor)) return reportsPage()
    if (page === "replenishment" && isAdmin) return replenishmentPage()
    if (page === "people" && isAdmin) return peoplePage()
    if (page === "reference" && isAdmin) return referencePage()
    if (page === "more" && isAdmin) return morePage()
    return (
      <EmptyState
        title="Workspace unavailable"
        text="Return to your home to continue."
        action="Go home"
        onAction={() => navigate("home")}
      />
    )
  }

  function renderSheet(): {
    title: string
    eyebrow?: string
    back?: {
      label: string
      onClick: () => void
    }
    content: ReactNode
  } | null {
    if (!sheet) return null
    if (sheet.type === "restock-confirm") {
      const task = restockTasks.find((entry) => entry.id === sheet.taskId)!
      const reversing = sheet.action === "reverse"
      return {
        title: reversing ? "Reverse this restock?" : "Mark as restocked?",
        eyebrow: "REPLENISHMENT CONFIRMATION",
        content: (
          <>
            <p className="sheet-description">
              {reversing
                ? "Stock returns to the previous figure. The original entry stays in Activity."
                : `Stock will increase by ${task.quantity}. A restock transaction is recorded under your name.`}
            </p>
            <div className="detail-table">
              <div>
                <span>Item</span>
                <strong>{task.item}</strong>
              </div>
              <div>
                <span>Quantity</span>
                <strong>× {task.quantity}</strong>
              </div>
            </div>
            <Button
              variant={reversing ? "danger" : "primary"}
              onClick={() => {
                const time = new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                })
                setRestockTasks((currentTasks) =>
                  currentTasks.map((entry) =>
                    entry.id === task.id
                      ? reversing
                        ? {
                            ...entry,
                            restocked: false,
                            record: "Not restocked yet",
                            activity: [
                              ...entry.activity,
                              {
                                text: `${entry.quantity} unit restock reversed`,
                                meta: `You · Today ${time} · Resulting stock returned`,
                              },
                            ],
                          }
                        : {
                            ...entry,
                            restocked: true,
                            record: `${entry.quantity} units by you · Today ${time}`,
                            activity: [
                              ...entry.activity,
                              {
                                text: `${entry.quantity} units restocked`,
                                meta: `You · Today ${time} · Resulting stock increased`,
                              },
                            ],
                          }
                      : entry,
                  ),
                )
                if (reversing) {
                  setSheet({ type: "restock-detail", taskId: task.id })
                } else {
                  setSheet(null)
                  notify(`${task.quantity} units marked as restocked.`)
                }
              }}
            >
              {reversing ? "Reverse restock" : "Confirm restock"}
            </Button>
            <Button variant="ghost" onClick={() => setSheet(null)}>
              Cancel
            </Button>
          </>
        ),
      }
    }
    if (sheet.type === "restock-detail") {
      const task = restockTasks.find((entry) => entry.id === sheet.taskId)!
      return {
        title: task.item,
        eyebrow: `REPLENISHMENT · #${task.id}`,
        content: (
          <>
            <div className="detail-table">
              <div>
                <span>Quantity</span>
                <strong>× {task.quantity}</strong>
              </div>
              <div>
                <span>Assigned to</span>
                <strong>{task.assigned || "Unassigned"}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>{task.status}</strong>
              </div>
              <div>
                <span>Restock record</span>
                <strong>{task.record}</strong>
              </div>
            </div>
            <SectionTitle>Activity</SectionTitle>
            <div className="restock-activity">
              {task.activity.length ? (
                task.activity.map((entry, index) => (
                  <div key={`${entry.text}-${index}`}>
                    <span className="timeline-icon">
                      <Icon
                        name={
                          entry.text.includes("reversed") ? "return" : "check"
                        }
                      />
                    </span>
                    <span>
                      <strong>{entry.text}</strong>
                      <small>{entry.meta}</small>
                    </span>
                  </div>
                ))
              ) : (
                <p className="sheet-description">No restock activity yet.</p>
              )}
            </div>
            <Button
              variant={task.restocked ? "danger" : "primary"}
              onClick={() =>
                setSheet({
                  type: "restock-confirm",
                  taskId: task.id,
                  action: task.restocked ? "reverse" : "mark",
                })
              }
            >
              {task.restocked ? "Reverse restock" : "Mark restocked"}
            </Button>
          </>
        ),
      }
    }
    if (sheet.type === "person") {
      const person = {
        alice: ["Alice Worker", "alice@iovend.com"],
        bob: ["Bob Supervisor", "bob@iovend.com"],
        demo: ["Demo Worker", "worker@iovend.com"],
      }[sheet.personId] || ["User", ""]
      return {
        title: person[0],
        eyebrow: "READ-ONLY USER",
        content: (
          <>
            <div className="detail-table">
              <div>
                <span>Email</span>
                <strong>{person[1]}</strong>
              </div>
              <div>
                <span>Role</span>
                <strong>Role not set</strong>
              </div>
              <div>
                <span>Department</span>
                <strong>Not set</strong>
              </div>
              <div>
                <span>Credential</span>
                <strong>Badge</strong>
              </div>
              <div>
                <span>Machines</span>
                <strong>All</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>Active</strong>
              </div>
            </div>
            <div className="info-block">
              <Icon name="eye" />
              <p>This mobile view is read-only.</p>
            </div>
          </>
        ),
      }
    }
    if (sheet.type === "access-request") {
      const request =
        sheet.requestId === "access-1"
          ? {
              name: "Ravi Shah",
              role: "Maintenance Technician",
              access: "All Facility A machines",
            }
          : {
              name: "Leena Patel",
              role: "Line Operator",
              access: "North Tool Crib",
            }
      return {
        title: "Review access request",
        eyebrow: "PENDING ACCESS",
        content: (
          <>
            <div className="detail-table">
              <div>
                <span>Requester</span>
                <strong>{request.name}</strong>
              </div>
              <div>
                <span>Role</span>
                <strong>{request.role}</strong>
              </div>
              <div>
                <span>Requested access</span>
                <strong>{request.access}</strong>
              </div>
            </div>
            <Button
              onClick={() => {
                setSheet(null)
                notify(`${request.name} access approved.`)
              }}
            >
              Approve
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setSheet(null)
                notify(`${request.name} access rejected.`)
              }}
            >
              Reject
            </Button>
          </>
        ),
      }
    }
    if (sheet.type === "forgot")
      return {
        title: "Let’s get you back in.",
        eyebrow: "PIN SUPPORT",
        content: (
          <>
            <div className="info-block">
              <Icon name="lock" />
              <p>
                For your security, your PIN is managed by your organization.
              </p>
            </div>
            <p className="sheet-description">
              Contact your company administrator or visit the operations desk
              with your RFID card. They’ll verify your identity and help reset
              your PIN.
            </p>
            <div className="detail-table">
              <div>
                <span>Support location</span>
                <strong>Facility A · Operations desk</strong>
              </div>
              <div>
                <span>Hours</span>
                <strong>Monday–Friday, 06:00–18:00</strong>
              </div>
            </div>
            <Button onClick={() => setSheet(null)}>
              Back to sign in
              <Icon name="arrow" />
            </Button>
          </>
        ),
      }
    if (sheet.type === "problem")
      return {
        title: "Report a problem",
        eyebrow: "OPERATIONAL SUPPORT",
        content: (
          <>
            <p className="sheet-description">
              Tell the operations team what is preventing safe access or use.
            </p>
            {sheet.item && (
              <div className="return-product">
                <ItemImage item={sheet.item} />
                <div>
                  <h3>{sheet.item.name}</h3>
                  <p>
                    {sheet.item.category} · {sheet.item.sku}
                  </p>
                </div>
              </div>
            )}
            <label className="field">
              <span>Problem type</span>
              <select
                value={problemType}
                onChange={(event) => setProblemType(event.target.value)}
              >
                <option>Equipment issue</option>
                <option>RFID or access issue</option>
                <option>Kiosk or machine issue</option>
                <option>Incorrect availability</option>
                <option>General request / Other</option>
              </select>
            </label>
            {problemType === "General request / Other" && (
              <label className="field">
                <span>Custom title</span>
                <input
                  value={problemTitle}
                  onChange={(event) => setProblemTitle(event.target.value)}
                  placeholder="What do you need help with?"
                  maxLength={72}
                />
              </label>
            )}
            <label className="field">
              <span>Description</span>
              <textarea
                value={problemNote}
                onChange={(event) => setProblemNote(event.target.value)}
                placeholder="Describe the issue and where it occurred…"
                rows={4}
              />
            </label>
            <div className="info-block">
              <Icon name="help" />
              <p>
                Urgent safety issues should also be reported to your site
                supervisor immediately.
              </p>
            </div>
            <Button
              disabled={
                offline ||
                problemNote.trim().length < 8 ||
                (problemType === "General request / Other" &&
                  !problemTitle.trim())
              }
              onClick={() => {
                setSheet(null)
                setProblemNote("")
                setProblemTitle("")
                setProblemType("Equipment issue")
                notify("Problem reported to the operations team.")
              }}
            >
              Submit problem report
              <Icon name="arrow" />
            </Button>
          </>
        ),
      }
    if (sheet.type === "requests")
      return {
        title: "Your requests",
        eyebrow: "PLAN. REQUEST. COLLECT.",
        content: (
          <>
            <p className="sheet-description">
              Reservations and Additional Requests follow different paths. Track
              each next step here.
            </p>
            <div className="request-sheet-list">
              <button
                onClick={() => {
                  setSheet(null)
                  navigate("equipment")
                  setEquipmentTab("Reserved")
                }}
              >
                <Badge tone="blue">Reservations</Badge>
                <strong>{plannedReservations.length}</strong>
                <span>Equipment planned for collection</span>
                <Icon name="chevron" />
              </button>
              <div>
                <Badge tone="neutral">Additional Requests</Badge>
                <strong>{myApprovals.length}</strong>
                <span>Restricted, rationed, or out-of-stock items</span>
                <Icon name="chevron" />
              </div>
              <div>
                <Badge tone="warning">In Process</Badge>
                <strong>{pendingRequests.length}</strong>
                <span>Waiting for an administrator decision</span>
                <Icon name="clock" />
              </div>
              <button
                onClick={() => {
                  setSheet(null)
                  navigate("equipment")
                  setEquipmentTab("Reserved")
                }}
              >
                <Badge tone="success">Ready to Collect</Badge>
                <strong>{readyToCollect.length}</strong>
                <span>Approved and allocated for collection</span>
                <Icon name="chevron" />
              </button>
            </div>
            <Button
              onClick={() => {
                setSheet(null)
                navigate("find")
              }}
            >
              Find equipment
              <Icon name="arrow" />
            </Button>
          </>
        ),
      }
    if (sheet.type === "biometric")
      return {
        title: "Use faster sign-in next time?",
        eyebrow: "DEVICE SECURITY",
        content: (
          <>
            <div className="biometric-visual">
              <span>
                <Icon name="scan" />
              </span>
              <strong>Face ID or fingerprint</strong>
              <p>
                Use this device’s secure authentication after your first
                verified sign-in.
              </p>
            </div>
            <div className="info-block">
              <Icon name="shield" />
              <p>
                Your role and permissions still come from your IOVend account.
                Biometric data remains on this device.
              </p>
            </div>
            <Button
              onClick={() => {
                setSheet(null)
                notify("Biometric sign-in enabled for this device.")
              }}
            >
              <Icon name="scan" />
              Enable device authentication
            </Button>
            <Button variant="ghost" onClick={() => setSheet(null)}>
              Not now
            </Button>
          </>
        ),
      }
    if (sheet.type === "item") {
      const item = sheet.item
      const alreadyRequested = store.approvals.some(
        (a) =>
          a.name === user?.name &&
          a.itemId === item.id &&
          a.status === "Pending",
      )
      return {
        title: item.name,
        eyebrow: `${item.category.toUpperCase()} · ${item.sku}`,
        content: (
          <>
            <div className="detail-product-art">
              <ItemImage item={item} />
            </div>
            <div className="detail-badges">
              <Badge tone={item.stock ? "success" : "neutral"}>
                {item.stock ? `${item.stock} available` : "Out of stock"}
              </Badge>
              {item.calibrated && <Badge tone="blue">Calibration valid</Badge>}
            </div>
            <p className="sheet-description">{item.detail}</p>
            <div className="quick-technical">
              <div>
                <Icon name="report" />
                <span>
                  <strong>Technical</strong>
                  {item.specifications[0]}
                </span>
              </div>
              <div>
                <Icon name="shield" />
                <span>
                  <strong>Safety</strong>
                  {item.safety}
                </span>
              </div>
            </div>
            <div className="detail-table">
              <div>
                <span>Collection</span>
                <strong>Available at this location</strong>
              </div>
              <div>
                <span>Facility</span>
                <strong>Facility A · Ground floor</strong>
              </div>
              <div>
                <span>Access</span>
                <strong>
                  {!authorizedFor(item)
                    ? item.stock
                      ? "Additional request required"
                      : "Out of stock · Additional request required"
                    : "Authorized for your role"}
                </strong>
              </div>
              {item.calibrated && (
                <div>
                  <span>Calibration due</span>
                  <strong>12 Dec 2026</strong>
                </div>
              )}
            </div>
            <Button
              variant="secondary"
              onClick={() => setSheet({ type: "technical", item })}
            >
              <Icon name="report" />
              View PDF
              <Icon name="arrow" />
            </Button>
            {isAdmin ? (
              <>
                <div className="info-block">
                  <Icon name="tools" />
                  <p>
                    This is the item definition. Stock, location, replenishment,
                    and discrepancies are managed separately in Inventory.
                  </p>
                </div>
                <Button
                  onClick={() => {
                    setSheet(null)
                    navigate("inventory")
                  }}
                >
                  Review inventory
                  <Icon name="arrow" />
                </Button>
              </>
            ) : !authorizedFor(item) ? (
              <>
                <div className="info-block warning">
                  <Icon name="lock" />
                  <p>
                    You can view this equipment. Submit an Additional Request
                    for restricted, rationed, or unavailable items.
                  </p>
                </div>
                {!alreadyRequested && (
                  <label className="field">
                    <span>What do you need it for?</span>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Add a short work-related reason…"
                      rows={3}
                    />
                  </label>
                )}
                <Button
                  disabled={
                    offline || alreadyRequested || reason.trim().length < 5
                  }
                  onClick={() => {
                    if (!employee || !requireOnline()) return
                    setStore((s) => ({
                      ...s,
                      approvals: [
                        {
                          id: `AP-${Date.now().toString().slice(-5)}`,
                          itemId: item.id,
                          name: user!.name,
                          reason,
                          status: "Pending",
                          time: "Just now",
                        },
                        ...s.approvals,
                      ],
                    }))
                    setSheet(null)
                    notify(
                      "Request sent to your supervisor. We’ll keep you updated.",
                    )
                  }}
                >
                  <Icon name="shield" />
                  {alreadyRequested
                    ? "Additional Request · In process"
                    : "Submit Additional Request"}
                </Button>
              </>
            ) : (
              <>
                <Button disabled={!item.stock} onClick={() => addPick(item)}>
                  <Icon name="plus" />
                  {item.stock ? "Add to pick list" : "Currently unavailable"}
                </Button>
                <p className="fine-print">
                  Reserve in the app. Collect at the physical machine.
                </p>
              </>
            )}
            <Button
              variant="secondary"
              className="report-problem"
              onClick={() => {
                setProblemNote("")
                setSheet({ type: "problem", item })
              }}
            >
              <Icon name="help" />
              Report a problem
              <Icon name="arrow" />
            </Button>
            <p className="image-credit">{item.imageCredit}</p>
          </>
        ),
      }
    }
    if (sheet.type === "technical") {
      const item = sheet.item
      return {
        title: "Technical reference",
        eyebrow: `${item.name.toUpperCase()} · ${item.sku}`,
        back: {
          label: "Back to item",
          onClick: () => setSheet({ type: "item", item }),
        },
        content: (
          <article className="technical-document">
            <div className="technical-cover">
              <ItemImage item={item} />
              <div>
                <span>{item.category}</span>
                <h3>{item.name}</h3>
                <p>{item.reference}</p>
              </div>
            </div>
            <section>
              <h3>Full description</h3>
              <p>{item.detail}</p>
            </section>
            <section>
              <h3>Specifications</h3>
              <ul>
                {item.specifications.map((specification) => (
                  <li key={specification}>{specification}</li>
                ))}
              </ul>
            </section>
            <section>
              <h3>Safety information</h3>
              <p>{item.safety}</p>
            </section>
            <section>
              <h3>Usage guidance</h3>
              <p>{item.usage}</p>
            </section>
            {item.calibrated && (
              <section>
                <h3>Calibration & inspection</h3>
                <p>
                  Calibration is valid through 12 Dec 2026. Inspect the case,
                  controls and accessories before use; report any discrepancy
                  before collection.
                </p>
              </section>
            )}
            <section>
              <h3>Manufacturer & documentation</h3>
              <div className="detail-table">
                <div>
                  <span>Manufacturer</span>
                  <strong>{item.manufacturer}</strong>
                </div>
                <div>
                  <span>Reference</span>
                  <strong>{item.reference}</strong>
                </div>
                <div>
                  <span>Documentation</span>
                  <strong>
                    {item.category === "PPE"
                      ? "Safety specification & care guide"
                      : "Operating guide & inspection record"}
                  </strong>
                </div>
              </div>
            </section>
            <p className="image-credit">{item.imageCredit}</p>
          </article>
        ),
      }
    }
    if (sheet.type === "pick")
      return {
        title: "Your pick list",
        eyebrow: "PREPARE FOR THE WORK AHEAD",
        content: (
          <>
            {myPicks.length ? (
              <>
                <p className="sheet-description">
                  Name this list, review every item, then prepare one secure
                  handoff for collection.
                </p>
                <label className="field">
                  <span>Pick List name</span>
                  <input
                    value={pickListName}
                    onChange={(event) => setPickListName(event.target.value)}
                    placeholder="Example: Morning maintenance"
                    maxLength={42}
                  />
                </label>
                <div className="pick-items">
                  {myPicks.map((p) => {
                    const item = itemById(p.itemId)
                    return (
                      <div className="pick-item" key={p.itemId}>
                        <div className="small-product-art">
                          <ItemImage item={item} />
                        </div>
                        <div className="row-main">
                          <h3>{item.name}</h3>
                          <p>
                            {item.category} · {item.sku}
                          </p>
                          <div className="quantity-control">
                            <IconButton
                              name="minus"
                              label={`Remove one ${item.name}`}
                              onClick={() =>
                                setStore((s) => ({
                                  ...s,
                                  pickList: s.pickList.flatMap((r) =>
                                    owns(r) && r.itemId === p.itemId
                                      ? r.quantity > 1
                                        ? [{ ...r, quantity: r.quantity - 1 }]
                                        : []
                                      : [r],
                                  ),
                                }))
                              }
                            />
                            <span>{p.quantity}</span>
                            <IconButton
                              name="plus"
                              label={`Add one ${item.name}`}
                              disabled={p.quantity >= item.stock}
                              onClick={() =>
                                setStore((s) => ({
                                  ...s,
                                  pickList: s.pickList.map((r) =>
                                    owns(r) && r.itemId === p.itemId
                                      ? { ...r, quantity: r.quantity + 1 }
                                      : r,
                                  ),
                                }))
                              }
                            />
                          </div>
                        </div>
                        <IconButton
                          name="trash"
                          label={`Remove ${item.name} from list`}
                          onClick={() =>
                            setStore((s) => ({
                              ...s,
                              pickList: s.pickList.filter(
                                (r) => !(owns(r) && r.itemId === p.itemId),
                              ),
                            }))
                          }
                        />
                      </div>
                    )
                  })}
                </div>
                <label className="field">
                  <span>Collection machine</span>
                  <select
                    value={selectedMachine}
                    onChange={(e) => setSelectedMachine(e.target.value)}
                  >
                    {machines.map((m) => (
                      <option
                        key={m.id}
                        value={m.id}
                        disabled={
                          m.status !== "Online" || m.id !== machines[0].id
                        }
                      >
                        {m.name}
                        {m.status !== "Online"
                          ? " · Offline"
                          : m.id !== machines[0].id
                            ? " · Items unavailable here"
                            : ""}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="info-block">
                  <Icon name="clock" />
                  <p>
                    Your equipment will be held for 30 minutes. Physical
                    collection happens at the kiosk.
                  </p>
                </div>
                <div className="pick-sticky-action">
                  <Button
                    disabled={offline || !pickListName.trim()}
                    onClick={reservePicks}
                  >
                    Reserve & prepare access
                    <Icon name="arrow" />
                  </Button>
                </div>
              </>
            ) : (
              <EmptyState
                icon="list"
                title="Good work starts with a plan."
                text="Find the tools and equipment you need, then add them to your pick list."
                action="Find equipment"
                onAction={() => {
                  setSheet(null)
                  navigate("find")
                }}
              />
            )}
          </>
        ),
      }
    if (sheet.type === "access") {
      const machine = machines.find((m) => m.id === sheet.machineId)!
      const payloadId = `IOV-${sheet.ids.length}-${sheet.machineId.slice(-3)}`
      return {
        title:
          sheet.stage === 0
            ? "Your tools are waiting."
            : "Continue at the kiosk.",
        eyebrow:
          sheet.stage === 0
            ? "RESERVATION CONFIRMED"
            : "PHYSICAL MACHINE HANDOFF",
        content: (
          <>
            <div className="access-visual">
              <div className="access-ring">
                <EquipmentArt type="machine" />
              </div>
              <span className="access-check">
                <Icon name={sheet.stage === 0 ? "check" : "card"} />
              </span>
            </div>
            <div className="access-machine">
              <h3>{pickListName || "Your Pick List"}</h3>
              <p>Ready at the nearby vending machine</p>
            </div>
            {sheet.stage === 0 && (
              <div className="handoff-output">
                <Segments
                  options={["QR code", "NFC"]}
                  value={handoffMethod}
                  onChange={setHandoffMethod}
                />
                {handoffMethod === "QR code" ? (
                  <div
                    className="qr-payload"
                    role="img"
                    aria-label={`QR handoff payload ${payloadId}`}
                  >
                    <div className="qr-grid">
                      {Array.from({ length: 121 }, (_, index) => (
                        <span
                          className={
                            index % 7 === 0 ||
                            index % 11 === 0 ||
                            (index * 3 + (index % 5)) % 8 < 3
                              ? "filled"
                              : ""
                          }
                          key={index}
                        />
                      ))}
                    </div>
                    <div>
                      <strong>Scan at the kiosk</strong>
                      <span>{payloadId}</span>
                    </div>
                  </div>
                ) : (
                  <div className="nfc-payload">
                    <span>
                      <Icon name="scan" />
                    </span>
                    <div>
                      <strong>NFC payload prepared</strong>
                      <p>
                        Hold this phone or an approved handheld near the kiosk
                        reader.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
            <div className="handoff-steps">
              <div>
                <span>1</span>
                <div>
                  <strong>Head to the machine</strong>
                  <p>Your equipment is reserved for collection.</p>
                </div>
              </div>
              <div>
                <span>2</span>
                <div>
                  <strong>Authenticate with your RFID card</strong>
                  <p>The kiosk verifies your permissions.</p>
                </div>
              </div>
              <div>
                <span>3</span>
                <div>
                  <strong>Collect at the kiosk</strong>
                  <p>Physical dispensing happens at the machine.</p>
                </div>
              </div>
            </div>
            {sheet.stage === 0 ? (
              <Button onClick={() => setSheet({ ...sheet, stage: 1 })}>
                Prepare kiosk handoff
                <Icon name="arrow" />
              </Button>
            ) : (
              <>
                <div className="info-block">
                  <Icon name="help" />
                  <p>
                    This prototype has no hardware connection. Simulate the
                    kiosk’s completed pickup below.
                  </p>
                </div>
                <Button
                  disabled={offline}
                  onClick={() => confirmPick(sheet.ids, sheet.machineId)}
                >
                  <Icon name="check" />
                  Simulate completed kiosk pickup
                </Button>
              </>
            )}
            <Button
              variant="ghost"
              onClick={() => {
                setSheet(null)
                navigate("equipment")
                setEquipmentTab("Reserved")
              }}
            >
              Collect later
            </Button>
          </>
        ),
      }
    }
    if (sheet.type === "return") {
      const item = itemById(sheet.holding.itemId)
      return {
        title:
          sheet.stage === 0
            ? "Prepare your return"
            : sheet.stage === 1
              ? "How’s the equipment?"
              : "Return at the machine.",
        eyebrow: "KEEP THE WORKSPACE MOVING",
        content: (
          <>
            <div className="return-product">
              <ItemImage item={item} />
              <div>
                <h3>{item.name}</h3>
                <p>
                  {item.sku} · {sheet.holding.id}
                </p>
              </div>
            </div>
            {sheet.stage === 0 ? (
              <>
                <p className="sheet-description">
                  Choose where you’ll return this item. The machine handles the
                  physical return.
                </p>
                <label className="field">
                  <span>Return location</span>
                  <select
                    value={selectedMachine}
                    onChange={(e) => setSelectedMachine(e.target.value)}
                  >
                    {machines.map((m) => (
                      <option
                        value={m.id}
                        key={m.id}
                        disabled={m.status !== "Online"}
                      >
                        {m.name}
                        {m.status !== "Online" ? " · Offline" : ""}
                      </option>
                    ))}
                  </select>
                </label>
                <Button
                  disabled={offline}
                  onClick={() => setSheet({ ...sheet, stage: 1 })}
                >
                  Continue
                  <Icon name="arrow" />
                </Button>
              </>
            ) : sheet.stage === 1 ? (
              <>
                <p className="sheet-description">
                  Choose the condition so the next person can work safely.
                </p>
                <div className="condition-options">
                  {[
                    {
                      name: "Good",
                      detail: "Working as expected. Ready for its next job.",
                      icon: "check",
                    },
                    {
                      name: "Damaged",
                      detail: "Removed from circulation for inspection.",
                      icon: "alert",
                    },
                    {
                      name: "Needs Calibration",
                      detail: "Held for calibration before the next issue.",
                      icon: "shield",
                    },
                  ].map((c) => (
                    <button
                      className={condition === c.name ? "selected" : ""}
                      key={c.name}
                      onClick={() => setCondition(c.name)}
                    >
                      <Icon name={c.icon} />
                      <div>
                        <strong>{c.name}</strong>
                        <p>{c.detail}</p>
                      </div>
                      <span className="radio-dot" />
                    </button>
                  ))}
                </div>
                <Button onClick={() => setSheet({ ...sheet, stage: 2 })}>
                  Prepare physical return
                  <Icon name="arrow" />
                </Button>
              </>
            ) : (
              <>
                <div className="info-block">
                  <Icon name="machine" />
                  <p>
                    Authenticate at{" "}
                    {machines.find((m) => m.id === selectedMachine)?.name}, then
                    place the item in its designated return compartment.
                  </p>
                </div>
                <div className="detail-table">
                  <div>
                    <span>Recorded condition</span>
                    <strong>{condition}</strong>
                  </div>
                  <div>
                    <span>Next step</span>
                    <strong>
                      {condition === "Good"
                        ? "Available after verification"
                        : "Inspection before reissue"}
                    </strong>
                  </div>
                </div>
                <p className="fine-print">
                  Prototype simulation: confirm only after the physical return
                  is complete.
                </p>
                <Button
                  disabled={offline}
                  onClick={() => confirmReturn(sheet.holding)}
                >
                  <Icon name="check" />
                  Simulate completed kiosk return
                </Button>
              </>
            )}
          </>
        ),
      }
    }
    if (sheet.type === "machine") {
      const machine = machines.find((m) => m.id === sheet.machineId)!
      return {
        title: machine.name,
        eyebrow: machine.id,
        content: (
          <>
            <div className="machine-detail-art">
              <EquipmentArt type="machine" />
            </div>
            <Badge
              tone={
                machine.status === "Online"
                  ? "success"
                  : machine.status === "Maintenance"
                    ? "blue"
                    : machine.status === "Fault"
                      ? "danger"
                      : "neutral"
              }
            >
              {machine.status}
            </Badge>
            <div className="detail-table">
              <div>
                <span>Location</span>
                <strong>{machine.location}</strong>
              </div>
              <div>
                <span>Walking distance</span>
                <strong>{machine.distance} from your workspace</strong>
              </div>
              <div>
                <span>Inventory fill</span>
                <strong>{machine.stock}% stocked</strong>
              </div>
              <div>
                <span>Access method</span>
                <strong>RFID card at the kiosk</strong>
              </div>
              <div>
                <span>Last communication</span>
                <strong>{machine.lastCommunication}</strong>
              </div>
              <div>
                <span>Active issue</span>
                <strong>{machine.issue}</strong>
              </div>
              <div>
                <span>Severity</span>
                <strong>{machine.severity}</strong>
              </div>
              <div>
                <span>Maintenance state</span>
                <strong>{machine.maintenance}</strong>
              </div>
            </div>
            {isAdmin && (
              <Button
                variant="secondary"
                onClick={() => {
                  setSheet(null)
                  navigate("places")
                }}
              >
                <Icon name="location" />
                View location
                <Icon name="arrow" />
              </Button>
            )}
            {machine.status === "Offline" && (
              <div className="info-block warning">
                <Icon name="offline" />
                <p>
                  This machine is currently unavailable. Use another machine or
                  wait for it to reconnect.
                </p>
              </div>
            )}
            {isAdmin && (
              <>
                <div className="info-block">
                  <Icon name="lock" />
                  <p>
                    Machine configuration is view-only on mobile. Use your
                    desktop workspace to make configuration changes.
                  </p>
                </div>
                <Button
                  variant="secondary"
                  onClick={() => {
                    if (!requireOnline()) return
                    setSheet(null)
                    notify(`${machine.name} status acknowledged.`)
                  }}
                >
                  Acknowledge status
                  <Icon name="check" />
                </Button>
              </>
            )}
          </>
        ),
      }
    }
    if (sheet.type === "inventory") {
      const item = sheet.item
      const target =
        item.category === "PPE" || item.category === "Consumables" ? 30 : 8
      const onLoan = store.holdings.filter(
        (holding) => holding.itemId === item.id && holding.state === "Current",
      ).length
      const task = store.tasks.find((entry) => entry.itemId === item.id)
      const createReplenishment = () => {
        if (!requireOnline()) return
        if (task) {
          notify("A replenishment task already exists for this item.")
          return
        }
        setStore((currentStore) => ({
          ...currentStore,
          tasks: [
            {
              id: `RS-${Date.now().toString().slice(-4)}`,
              itemId: item.id,
              machine: machines[0].id,
              current: item.stock,
              target,
              priority: item.stock < target * 0.25 ? "High priority" : "Normal",
              status: "To do",
            },
            ...currentStore.tasks,
          ],
        }))
        setSheet(null)
        notify("Replenishment task created and assigned.")
      }
      return {
        title: item.name,
        eyebrow: `INVENTORY · ${item.sku}`,
        content: (
          <>
            <div className="return-product">
              <ItemImage item={item} />
              <div>
                <h3>{item.name}</h3>
                <Badge
                  tone={
                    item.stock === 0
                      ? "danger"
                      : item.stock < target * 0.35
                        ? "warning"
                        : "success"
                  }
                >
                  {item.stock === 0
                    ? "Critical · Out of stock"
                    : item.stock < target * 0.35
                      ? "Under minimum"
                      : "Healthy"}
                </Badge>
              </div>
            </div>
            <div className="detail-table">
              <div>
                <span>Location</span>
                <strong>North Tool Crib · Facility A</strong>
              </div>
              <div>
                <span>Current stock</span>
                <strong>{item.stock} units</strong>
              </div>
              <div>
                <span>Target / minimum</span>
                <strong>
                  {target} / {Math.ceil(target * 0.35)} units
                </strong>
              </div>
              <div>
                <span>Currently on loan</span>
                <strong>{onLoan}</strong>
              </div>
              <div>
                <span>Replenishment</span>
                <strong>{task ? task.status : "Not scheduled"}</strong>
              </div>
              <div>
                <span>Discrepancy</span>
                <strong>
                  {item.id === "gloves"
                    ? "Count variance · 2 units"
                    : "No open discrepancy"}
                </strong>
              </div>
            </div>
            {item.id === "gloves" && (
              <div className="info-block warning">
                <Icon name="alert" />
                <p>
                  The last physical count is two units below the recorded
                  balance. Review during replenishment.
                </p>
              </div>
            )}
            {isAdmin ? (
              <>
                <Button
                  disabled={!!task || item.stock >= target || offline}
                  onClick={createReplenishment}
                >
                  <Icon name="plus" />
                  {task
                    ? "Replenishment already scheduled"
                    : "Create replenishment"}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => notify("Inventory review recorded.")}
                >
                  Review discrepancy
                  <Icon name="arrow" />
                </Button>
              </>
            ) : (
              <Button
                variant="secondary"
                onClick={() => {
                  setSheet(null)
                  navigate("tasks")
                }}
              >
                View replenishment tasks
                <Icon name="arrow" />
              </Button>
            )}
          </>
        ),
      }
    }
    if (sheet.type === "approval") {
      const a = sheet.approval
      const approvalItem = itemById(a.itemId)
      const minimum =
        approvalItem.category === "PPE" ||
        approvalItem.category === "Consumables"
          ? 11
          : 3
      return {
        title: "Access request",
        eyebrow: a.id,
        content: (
          <>
            <div className="return-product">
              <ItemImage item={approvalItem} />
              <div>
                <h3>{approvalItem.name}</h3>
                <Badge
                  tone={
                    a.status === "Pending"
                      ? "warning"
                      : a.status === "Approved"
                        ? "success"
                        : a.status === "Rejected"
                          ? "danger"
                          : "blue"
                  }
                >
                  {a.status}
                </Badge>
              </div>
            </div>
            <div className="detail-table">
              <div>
                <span>Requested by</span>
                <strong>{a.name}</strong>
              </div>
              <div>
                <span>Department</span>
                <strong>Mechanical Engineering</strong>
              </div>
              <div>
                <span>Quantity requested</span>
                <strong>1 unit</strong>
              </div>
              <div>
                <span>Stock remaining</span>
                <strong>{approvalItem.stock} units</strong>
              </div>
              <div>
                <span>Minimum order level</span>
                <strong>{minimum} units</strong>
              </div>
              <div>
                <span>User rationing</span>
                <strong>1 of 1 remaining this period</strong>
              </div>
              <div>
                <span>Restriction status</span>
                <strong>
                  {approvalItem.restricted
                    ? "Restricted · Approval required"
                    : approvalItem.stock === 0
                      ? "Out of stock · Allocation required"
                      : "Additional quantity review"}
                </strong>
              </div>
              <div>
                <span>Requested</span>
                <strong>{a.time}</strong>
              </div>
            </div>
            <h3 className="sheet-section-title">Work justification</h3>
            <blockquote>{a.reason}</blockquote>
            {a.status === "Pending" && (
              <>
                <label className="field">
                  <span>
                    Decision note{" "}
                    <span className="optional">(required to reject)</span>
                  </span>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Add context for your decision…"
                    rows={3}
                  />
                </label>
                <Button
                  disabled={offline}
                  onClick={() => decideApproval(a, "Approved")}
                >
                  <Icon name="check" />
                  Approve access
                </Button>
                <Button
                  variant="danger"
                  disabled={offline || reason.trim().length < 5}
                  onClick={() => decideApproval(a, "Rejected")}
                >
                  Reject request
                </Button>
                <Button
                  variant="ghost"
                  disabled={offline}
                  onClick={() => decideApproval(a, "Justification requested")}
                >
                  Request more information
                </Button>
              </>
            )}
            {a.status === "Rejected" && (
              <>
                <div className="info-block warning">
                  <Icon name="alert" />
                  <p>
                    Management escalation can reverse this decision. Whether the
                    original rejection remains in history is an open client
                    policy.
                  </p>
                </div>
                <Button
                  disabled={offline}
                  onClick={() => decideApproval(a, "Approved")}
                >
                  <Icon name="check" />
                  Revoke rejection and approve
                </Button>
              </>
            )}
            <p className="fine-print">
              Every decision is recorded in the operational audit trail.
            </p>
          </>
        ),
      }
    }
    if (sheet.type === "task") {
      const task = store.tasks.find((t) => t.id === sheet.task.id)!
      return {
        title:
          sheet.stage === 2
            ? "Task completed"
            : sheet.stage === 0
              ? "Replenishment task"
              : "Verify your replenishment",
        eyebrow: task.id,
        content: (
          <>
            <div className="return-product">
              <ItemImage item={itemById(task.itemId)} />
              <div>
                <h3>{itemById(task.itemId).name}</h3>
                <p>{machines.find((m) => m.id === task.machine)?.name}</p>
              </div>
            </div>
            <div className="detail-table">
              <div>
                <span>Machine</span>
                <strong>{task.machine}</strong>
              </div>
              <div>
                <span>Current stock</span>
                <strong>{task.current} units</strong>
              </div>
              <div>
                <span>Target stock</span>
                <strong>{task.target} units</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>{task.status}</strong>
              </div>
            </div>
            {sheet.stage === 0 ? (
              <>
                <div className="info-block">
                  <Icon name="machine" />
                  <p>
                    Authenticate at the machine and replenish{" "}
                    {task.target - task.current} units in the designated
                    compartment.
                  </p>
                </div>
                <Button
                  disabled={offline}
                  onClick={() => {
                    if (!requireOnline()) return
                    setStore((s) => ({
                      ...s,
                      tasks: s.tasks.map((t) =>
                        t.id === task.id ? { ...t, status: "In progress" } : t,
                      ),
                    }))
                    setSheet({ ...sheet, stage: 1 })
                  }}
                >
                  Start task
                  <Icon name="arrow" />
                </Button>
              </>
            ) : sheet.stage === 1 ? (
              <>
                <p className="sheet-description">
                  After physical replenishment, verify the actual quantity added
                  to the machine.
                </p>
                <Field
                  label="Quantity replenished"
                  inputMode="numeric"
                  type="number"
                  min="0"
                  max="1000"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
                <label className="field">
                  <span>
                    Discrepancy or observation{" "}
                    <span className="optional">(if applicable)</span>
                  </span>
                  <textarea
                    value={discrepancy}
                    onChange={(e) => setDiscrepancy(e.target.value)}
                    placeholder="Report missing stock or a quantity difference…"
                    rows={3}
                  />
                </label>
                {Number(quantity) !== task.target - task.current && (
                  <div className="info-block warning">
                    <Icon name="alert" />
                    <p>
                      The quantity differs from the task. Please explain the
                      discrepancy.
                    </p>
                  </div>
                )}
                <Button disabled={offline} onClick={() => completeTask(task)}>
                  <Icon name="check" />
                  Verify & complete task
                </Button>
              </>
            ) : (
              <>
                <Badge tone="success">Verified & recorded</Badge>
                {task.discrepancy && (
                  <div className="info-block warning">
                    <Icon name="alert" />
                    <p>Discrepancy reported: {task.discrepancy}</p>
                  </div>
                )}
                <Button onClick={() => setSheet(null)}>
                  Back to tasks
                  <Icon name="arrow" />
                </Button>
              </>
            )}
          </>
        ),
      }
    }
    if (sheet.type === "event") {
      const event = sheet.event
      return {
        title: `${event.kind} record`,
        eyebrow: event.id,
        content: (
          <>
            <div className="return-product">
              <ItemImage item={itemById(event.itemId)} />
              <div>
                <h3>{itemById(event.itemId).name}</h3>
                <p>{itemById(event.itemId).sku}</p>
              </div>
            </div>
            <div className="detail-table">
              <div>
                <span>Action</span>
                <strong>{event.kind}</strong>
              </div>
              <div>
                <span>User</span>
                <strong>{event.user}</strong>
              </div>
              <div>
                <span>Machine</span>
                <strong>{event.machine}</strong>
              </div>
              <div>
                <span>When</span>
                <strong>{event.time}</strong>
              </div>
              <div>
                <span>Outcome</span>
                <strong>{event.outcome}</strong>
              </div>
              <div>
                <span>Transaction</span>
                <strong>{event.id}</strong>
              </div>
            </div>
            <div className="info-block">
              <Icon name="shield" />
              <p>
                This record is part of the operational audit trail and cannot be
                edited.
              </p>
            </div>
            {(isAuditor || isAdmin) && (
              <Button
                variant="secondary"
                onClick={() => {
                  exportPDF([event])
                  notify("Evidence exported as PDF.")
                }}
              >
                Export evidence
                <Icon name="download" />
              </Button>
            )}
          </>
        ),
      }
    }
    if (sheet.type === "notifications") {
      const ownApprovals = store.approvals.filter(
        (a) => a.name === user?.name && a.status !== "Pending",
      )
      return {
        title: "Your updates",
        eyebrow: "STAY IN THE LOOP",
        content: (
          <>
            <p className="sheet-description">
              The important things, right when you need them.
            </p>
            {employee ? (
              <>
                {due.map((h) => (
                  <button
                    className="notification-row"
                    key={h.id}
                    onClick={() => {
                      setSheet(null)
                      navigate("equipment")
                      setEquipmentTab("Due")
                    }}
                  >
                    <div className="attention-icon amber">
                      <Icon name="clock" />
                    </div>
                    <div>
                      <h3>Return due today</h3>
                      <p>{itemById(h.itemId).name} is due at 14:00.</p>
                      <span className="micro">Today · 10:00</span>
                    </div>
                    <Icon name="chevron" />
                  </button>
                ))}
                {reserved.map((h) => (
                  <button
                    className="notification-row"
                    key={h.id}
                    onClick={() =>
                      setSheet({
                        type: "access",
                        ids: [h.id],
                        stage: 0,
                        machineId: h.machine,
                      })
                    }
                  >
                    <div className="attention-icon">
                      <Icon name="box" />
                    </div>
                    <div>
                      <h3>Your reservation is ready</h3>
                      <p>
                        {itemById(h.itemId).name} · {h.due}
                      </p>
                    </div>
                    <Icon name="chevron" />
                  </button>
                ))}
                {ownApprovals.map((a) => (
                  <div className="notification-row" key={a.id}>
                    <div className="attention-icon">
                      <Icon name="shield" />
                    </div>
                    <div>
                      <h3>Access request {a.status.toLowerCase()}</h3>
                      <p>{itemById(a.itemId).name}</p>
                    </div>
                  </div>
                ))}
                {!due.length && !reserved.length && !ownApprovals.length && (
                  <EmptyState
                    icon="bell"
                    title="You’re all caught up"
                    text="Important equipment and access updates will appear here."
                  />
                )}
              </>
            ) : (
              <>
                {isAdmin && (
                  <button
                    className="notification-row"
                    onClick={() => {
                      setSheet(null)
                      navigate("approvals")
                    }}
                  >
                    <div className="attention-icon amber">
                      <Icon name="shield" />
                    </div>
                    <div>
                      <h3>{pending.length} requests need your review</h3>
                      <p>Equipment access approvals are waiting.</p>
                    </div>
                    <Icon name="chevron" />
                  </button>
                )}
                <button
                  className="notification-row"
                  onClick={() => {
                    setSheet(null)
                    navigate(isAuditor ? "audit" : "machines")
                  }}
                >
                  <div className="attention-icon">
                    <Icon name="machine" />
                  </div>
                  <div>
                    <h3>Machine availability update</h3>
                    <p>2 machines are currently offline.</p>
                  </div>
                  <Icon name="chevron" />
                </button>
              </>
            )}
            <Button
              variant="ghost"
              onClick={() => {
                setAlertsRead(true)
                notify("All updates marked as read.")
                setSheet(null)
              }}
            >
              Mark all as read
              <Icon name="check" />
            </Button>
          </>
        ),
      }
    }
    if (sheet.type === "settings") {
      const section = sheet.section
      return {
        title: section,
        eyebrow: "YOUR WORKSPACE, YOUR WAY",
        content:
          section === "Notifications" ? (
            <>
              <p className="sheet-description">
                Choose which operational reminders you receive.
              </p>
              {[
                {
                  id: "returns",
                  title: "Return reminders",
                  text: "Know when your equipment is due.",
                },
                {
                  id: "reservations",
                  title: "Reservation updates",
                  text: "Collection windows and status changes.",
                },
                {
                  id: "operations",
                  title: "Operational alerts",
                  text: "Access requests and machine updates.",
                },
              ].map((pref) => (
                <div className="settings-row" key={pref.id}>
                  <div>
                    <h3>{pref.title}</h3>
                    <p>{pref.text}</p>
                  </div>
                  <Toggle
                    checked={
                      notificationPrefs[
                        (pref.id as keyof typeof notificationPrefs)
                      ]
                    }
                    label={pref.title}
                    onChange={() =>
                      setNotificationPrefs((p) => ({
                        ...p,
                        [pref.id]: !p[(pref.id as keyof typeof p)],
                      }))
                    }
                  />
                </div>
              ))}
              <p className="fine-print">
                Notification preferences apply to this prototype session.
              </p>
            </>
          ) : section === "Preferences" ? (
            <>
              <div className="settings-row">
                <div>
                  <h3>Reduced motion</h3>
                  <p>Keep transitions simple and subtle.</p>
                </div>
                <Toggle
                  checked={reducedMotion}
                  label="Reduce motion"
                  onChange={() => setReducedMotion(!reducedMotion)}
                />
              </div>
              <div className="settings-row">
                <div>
                  <h3>Offline browsing</h3>
                  <p>Preview cached equipment without connectivity.</p>
                </div>
                <Toggle
                  checked={manualOffline}
                  label="Offline browsing"
                  onChange={() => {
                    setManualOffline(!manualOffline)
                    if (manualOffline) {
                      setSyncing(true)
                      setTimeout(() => setSyncing(false), 1600)
                    }
                  }}
                />
              </div>
              <div className="info-block">
                <Icon name="offline" />
                <p>
                  Offline mode keeps your cached workspace available.
                  Reservations, approvals and confirmations require a
                  connection.
                </p>
              </div>
            </>
          ) : section === "Security" ? (
            <>
              <div className="info-block">
                <Icon name="shield" />
                <p>
                  Your organization protects access with RFID identification and
                  a personal PIN.
                </p>
              </div>
              <div className="detail-table">
                <div>
                  <span>Authentication</span>
                  <strong>RFID card + PIN</strong>
                </div>
                <div>
                  <span>Session</span>
                  <strong>Active on this device</strong>
                </div>
                <div>
                  <span>Access status</span>
                  <strong>Authorized</strong>
                </div>
              </div>
              <Button
                variant="secondary"
                onClick={() => setSheet({ type: "forgot" })}
              >
                Get PIN reset help
                <Icon name="arrow" />
              </Button>
            </>
          ) : (
            <>
              <div className="detail-table">
                <div>
                  <span>Name</span>
                  <strong>{user!.name}</strong>
                </div>
                <div>
                  <span>Employee ID</span>
                  <strong>{user!.id}</strong>
                </div>
                <div>
                  <span>RFID card</span>
                  <strong>{user!.rfid}</strong>
                </div>
                <div>
                  <span>Organization</span>
                  <strong>IOVend · Facility A</strong>
                </div>
                <div>
                  <span>Department</span>
                  <strong>{user!.department}</strong>
                </div>
              </div>
              <div className="info-block">
                <Icon name="lock" />
                <p>
                  Your identity and permissions are managed by your company
                  administrator. Contact the operations desk to update your
                  details.
                </p>
              </div>
            </>
          ),
      }
    }
    return null
  }
  const modal = renderSheet()

  return (
    <div className={`workspace-shell ${user ? "signed-in" : ""}`}>
      <aside className="desktop-story">
        <Brand light />
        <div className="story-content">
          <span className="story-eyebrow">
            <span />
            INDUSTRIAL INTELLIGENCE. HUMAN SIMPLICITY.
          </span>
          <h1>
            The right tools.
            <br />
            <span>A better workday.</span>
          </h1>
          <p>
            Everything you need to do your best work.
            <br />
            Connected, authorized, and ready when you are.
          </p>
          <div className="story-machine">
            <div className="story-orbit" />
            <EquipmentArt type="machine" />
            <div className="machine-callout callout-one">
              <span className="callout-icon">
                <Icon name="shield" />
              </span>
              <div>
                <strong>Access with confidence</strong>
                <span>The right permissions. Every time.</span>
              </div>
            </div>
            <div className="machine-callout callout-two">
              <span className="callout-icon">
                <Icon name="box" />
              </span>
              <div>
                <strong>Ready for what’s next</strong>
                <span>Your equipment, connected.</span>
              </div>
            </div>
          </div>
        </div>
        <div className="story-footer">
          <span>
            FIND<span className="footer-step">→</span>PREPARE
            <span className="footer-step">→</span>ACCESS
            <span className="footer-step">→</span>ACCOUNT
          </span>
          <span>BUILT FOR THE WORK AHEAD.</span>
        </div>
      </aside>
      <div className="mobile-shell">
        {splash ? (
          <div className="splash">
            <div className="splash-light" />
            <div className="splash-content">
              <Brand />
              <span className="eyebrow">SECURE MOBILE WORKSPACE</span>
              <h1>
                {user ? "Preparing your access." : "Loading your workspace."}
              </h1>
              <p>
                {user
                  ? "Loading your role, permissions, and equipment."
                  : "Getting IOVend ready for your workday."}
              </p>
            </div>
            <div className="splash-status" role="status">
              <div>
                <span className="splash-spinner" />
                <strong>Loading workspace…</strong>
              </div>
              <span className="splash-progress" />
              <p>IOVend keeps your operational access ready and accountable.</p>
            </div>
          </div>
        ) : !user ? (
          entry === "welcome" ? (
            <GetStarted onContinue={() => setEntry("sign-in")} />
          ) : (
            <Login
              onSignIn={signIn}
              onForgot={() => setSheet({ type: "forgot" })}
              onBack={() => setEntry("welcome")}
              offline={offline}
            />
          )
        ) : (
          <>
            <header className="app-header">
              <Brand />
              <div className="header-actions">
                <IconButton
                  className={`notifications-button ${
                    !alertsRead ? "unread" : ""
                  }`}
                  name="bell"
                  label="Open notifications"
                  onClick={() => setSheet({ type: "notifications" })}
                />
                <button
                  className="avatar"
                  aria-label="Open your profile"
                  onClick={() => navigate("profile")}
                >
                  {profilePhoto ? (
                    <img src={profilePhoto} alt="" />
                  ) : (
                    user.initials
                  )}
                </button>
              </div>
            </header>
            <main className="app-scroll" key={user.rfid}>
              {(offline || syncing) && (
                <div
                  className={`connection-banner ${syncing ? "syncing" : ""}`}
                  role="status"
                >
                  <Icon name={syncing ? "wifi" : "offline"} />
                  <span>
                    {syncing
                      ? "Syncing your workspace…"
                      : "You’re offline · Cached workspace available"}
                  </span>
                  {manualOffline && (
                    <button
                      onClick={() => {
                        setManualOffline(false)
                        setSyncing(true)
                        setTimeout(() => setSyncing(false), 1500)
                      }}
                    >
                      Reconnect
                    </button>
                  )}
                </div>
              )}
              <div className={`page-content page-${page}`} key={page}>
                {renderPage()}
              </div>
            </main>
            {employee && page === "find" && myPicks.length > 0 && (
              <button
                className="find-pick-bar"
                onClick={() => navigate("pick")}
              >
                <span className="find-pick-icon">
                  <Icon name="list" />
                </span>
                <span>
                  <strong>Your Pick List</strong>
                  <small>
                    {myPicks.reduce((total, item) => total + item.quantity, 0)}{" "}
                    {myPicks.reduce(
                      (total, item) => total + item.quantity,
                      0,
                    ) === 1
                      ? "item selected"
                      : "items selected"}
                  </small>
                </span>
                <span className="find-pick-count">
                  {myPicks.reduce((total, item) => total + item.quantity, 0)}
                </span>
                <Icon name="arrow" />
              </button>
            )}
            <nav
              className={`bottom-dock ${isAdmin ? "admin-dock" : ""}`}
              aria-label="Primary navigation"
            >
              {nav.map((tab) => {
                const active =
                  page === tab.id ||
                  (isAdmin &&
                    tab.id === "more" &&
                    [
                      "reports",
                      "items",
                      "replenishment",
                      "people",
                      "reference",
                    ].includes(page))
                return (
                  <button
                    key={tab.id}
                    className={active ? "active" : ""}
                    aria-current={active ? "page" : undefined}
                    aria-label={tab.label}
                    onClick={() => navigate(tab.id)}
                  >
                    <span className="dock-icon">
                      <Icon name={tab.icon} />
                      {tab.id === "approvals" && pending.length > 0 && (
                        <span className="dock-badge">{pending.length}</span>
                      )}
                    </span>
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </nav>
          </>
        )}
        {modal && (
          <div className="sheet-backdrop" onClick={() => setSheet(null)}>
            <section
              className="sheet"
              role="dialog"
              aria-modal="true"
              aria-labelledby="sheet-title"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sheet-handle" />
              <div className={`sheet-header ${modal.back ? "has-back" : ""}`}>
                {modal.back && (
                  <IconButton
                    name="back"
                    label={modal.back.label}
                    onClick={modal.back.onClick}
                  />
                )}
                <div className="sheet-title-block">
                  {modal.eyebrow && (
                    <span className="eyebrow">{modal.eyebrow}</span>
                  )}
                  <h2 id="sheet-title">{modal.title}</h2>
                </div>
                <IconButton
                  name="close"
                  label="Close dialog"
                  onClick={() => setSheet(null)}
                />
              </div>
              <div className="sheet-content">{modal.content}</div>
            </section>
          </div>
        )}
        {toast && (
          <div className="toast" role="status">
            <Icon name={toast.includes("offline") ? "offline" : "check"} />
            <span>{toast}</span>
          </div>
        )}
      </div>
    </div>
  )
}

function Search({
  value,
  onChange,
  placeholder,
  onFilter,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  onFilter?: () => void
}) {
  return (
    <div className="search-box">
      <Icon name="search" />
      <input
        type="search"
        aria-label={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <IconButton
          name="close"
          label="Clear search"
          onClick={() => onChange("")}
        />
      )}
      {onFilter && (
        <IconButton name="filter" label="Filter equipment" onClick={onFilter} />
      )}
    </div>
  )
}

function GetStarted({ onContinue }: { onContinue: () => void }) {
  return (
    <main className="login-screen welcome-screen">
      <div className="welcome-brand">
        <Brand />
      </div>
      <div className="login-intro">
        <span className="eyebrow">A BETTER WAY TO WORK</span>
        <h1>
          Everything you need.
          <br />
          <span>Ready for your shift.</span>
        </h1>
        <p>Your tools. Your access. Your workspace.</p>
        <section className="get-started-action">
          <Button onClick={onContinue}>
            Get started
            <Icon name="arrow" />
          </Button>
        </section>
        <div className="login-art">
          <img
            className="item-image onboarding-hero-image"
            src={onboardingHero}
            alt="IOVend industrial tools and personal protective equipment"
          />
        </div>
      </div>
    </main>
  )
}

function Login({
  onSignIn,
  onForgot,
  onBack,
  offline,
}: {
  onSignIn: (user: User) => void
  onForgot: () => void
  onBack: () => void
  offline: boolean
}) {
  const [rfid, setRfid] = useState("RFID-EMP-001")
  const [pin, setPin] = useState("1234")
  const [showPin, setShowPin] = useState(false)
  const [showDemo, setShowDemo] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [scanning, setScanning] = useState(false)
  function submit(e: FormEvent) {
    e.preventDefault()
    setError("")
    if (offline) {
      setError("You’re offline. Reconnect to sign in securely.")
      return
    }
    const user = users.find((u) => u.rfid === rfid.trim().toUpperCase())
    if (!user || pin !== "1234") {
      setError(
        "We couldn’t verify your card and PIN. Check your details and try again.",
      )
      return
    }
    setLoading(true)
    setTimeout(() => onSignIn(user), 650)
  }
  return (
    <main className="login-screen">
      <header className="login-header">
        <IconButton name="back" label="Back to get started" onClick={onBack} />
        <Brand />
        <span className="enterprise-label">
          <Icon name="shield" />
          SECURE
        </span>
      </header>
      <section className="login-form-section">
        <div className="login-form-heading">
          <span className="eyebrow">RFID AUTHENTICATION</span>
          <h2>Welcome back.</h2>
          <p>Your card identifies your role and opens the right workspace.</p>
        </div>
        <div className="auth-card">
          <button
            type="button"
            className={`rfid-scan-option ${scanning ? "scanning" : ""}`}
            disabled={scanning || offline}
            onClick={() => {
              setScanning(true)
              setError("")
              setTimeout(() => {
                setRfid("RFID-EMP-001")
                setScanning(false)
              }, 900)
            }}
          >
            <span>
              <Icon name="scan" />
            </span>
            <div>
              <strong>
                {scanning ? "Scanning for RFID…" : "Scan RFID card"}
              </strong>
              <small>
                {scanning
                  ? "Hold your card near this device"
                  : "Use the device reader to identify your account"}
              </small>
            </div>
            <Icon name={scanning ? "wifi" : "arrow"} />
          </button>
          <div className="auth-divider">
            <span>or enter your credentials</span>
          </div>
          <form onSubmit={submit}>
            <div className="login-input">
              <label htmlFor="rfid">RFID card number</label>
              <div>
                <Icon name="card" />
                <input
                  id="rfid"
                  autoComplete="username"
                  autoCapitalize="characters"
                  spellCheck={false}
                  value={rfid}
                  onChange={(e) => {
                    setRfid(e.target.value)
                    setError("")
                  }}
                  required
                  placeholder="Enter your RFID card number"
                  aria-invalid={!!error}
                />
              </div>
            </div>
            <div className="login-input">
              <div className="pin-label">
                <label htmlFor="pin">PIN</label>
                <button
                  type="button"
                  className="text-action"
                  onClick={onForgot}
                >
                  Forgot PIN?
                </button>
              </div>
              <div>
                <Icon name="lock" />
                <input
                  id="pin"
                  type={showPin ? "text" : "password"}
                  inputMode="numeric"
                  autoComplete="current-password"
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                    setError("")
                  }}
                  required
                  placeholder="Enter your PIN"
                  aria-invalid={!!error}
                />
                <IconButton
                  type="button"
                  name="eye"
                  label={showPin ? "Hide PIN" : "Show PIN"}
                  onClick={() => setShowPin(!showPin)}
                />
              </div>
            </div>
            {error && (
              <p className="form-error" role="alert">
                <Icon name="alert" />
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={loading || !rfid.trim() || pin.length < 4}
            >
              {loading ? (
                <>
                  <span className="button-loader" />
                  Verifying your access…
                </>
              ) : (
                <>
                  Sign in
                  <Icon name="arrow" />
                </>
              )}
            </Button>
          </form>
          <div className="login-security">
            <Icon name="lock" />
            <span>Encrypted access · Role resolved automatically</span>
          </div>
        </div>
        <div className="demo-access">
          <button
            className="demo-disclosure"
            onClick={() => setShowDemo(!showDemo)}
          >
            Prototype access · PIN <strong>1234</strong>
            <Icon name={showDemo ? "minus" : "plus"} />
          </button>
          {showDemo && (
            <div className="demo-credentials">
              <p>
                Use an RFID card below. Your permissions load automatically
                after sign-in.
              </p>
              {users.slice(0, 5).map((u) => (
                <div key={u.rfid}>
                  <code>{u.rfid}</code>
                  <span>{u.role}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
