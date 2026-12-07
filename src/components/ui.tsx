import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
} from "react"
import {
  Activity,
  Add,
  ArchiveBox,
  ArrowLeft2,
  ArrowRight,
  ArrowRight2,
  Box1,
  Card,
  Camera,
  Clock,
  CloseCircle,
  Designtools,
  DocumentDownload,
  DocumentText,
  Element4,
  Eye,
  FilterSearch,
  Home2,
  InfoCircle,
  Location,
  Lock1,
  Logout,
  Minus,
  MoreCircle,
  Notification,
  Refresh2,
  ScanBarcode,
  SearchNormal1,
  ShieldTick,
  Sun1,
  TaskSquare,
  TickCircle,
  Trash,
  User,
  Warning2,
  Wifi,
  WifiSquare,
} from "iconsax-react"

const icons = {
  home: Home2,
  search: SearchNormal1,
  tools: Designtools,
  activity: Activity,
  user: User,
  bell: Notification,
  arrow: ArrowRight,
  chevron: ArrowRight2,
  back: ArrowLeft2,
  plus: Add,
  minus: Minus,
  more: MoreCircle,
  check: TickCircle,
  close: CloseCircle,
  location: Location,
  clock: Clock,
  list: TaskSquare,
  shield: ShieldTick,
  lock: Lock1,
  eye: Eye,
  card: Card,
  camera: Camera,
  machine: Box1,
  return: Refresh2,
  filter: FilterSearch,
  download: DocumentDownload,
  report: DocumentText,
  box: ArchiveBox,
  logout: Logout,
  wifi: Wifi,
  offline: WifiSquare,
  alert: Warning2,
  grid: Element4,
  scan: ScanBarcode,
  trash: Trash,
  help: InfoCircle,
  sun: Sun1,
}

export function Icon({
  name,
  className = "",
}: {
  name: string
  className?: string
}) {
  const IconsaxIcon = icons[(name as keyof typeof icons)] || ArchiveBox
  return (
    <IconsaxIcon
      className={`icon ${className}`}
      size="100%"
      color="currentColor"
      variant="Linear"
      aria-hidden="true"
    />
  )
}

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "light" | "danger"
}) {
  return (
    <button className={`button button-${variant} ${className}`} {...props}>
      {children}
    </button>
  )
}

export function IconButton({
  name,
  label,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  name: string
  label: string
}) {
  return (
    <button
      aria-label={label}
      className={`icon-button ${className}`}
      {...props}
    >
      <Icon name={name} />
    </button>
  )
}

export function Field({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
    </label>
  )
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode
  tone?: "neutral" | "success" | "warning" | "blue" | "danger"
}) {
  return (
    <span className={`badge badge-${tone}`}>
      <Icon name={{ neutral: "help", success: "check", warning: "alert", blue: "help", danger: "close" }[tone]} />
      {children}
    </span>
  )
}

export function SectionTitle({
  children,
  action,
  onAction,
}: {
  children: ReactNode
  action?: string
  onAction?: () => void
}) {
  return (
    <div className="section-heading">
      <h2>{children}</h2>
      {action && (
        <button className="text-action" onClick={onAction}>
          {action}
          <Icon name="chevron" />
        </button>
      )}
    </div>
  )
}

export function PageTitle({
  title,
  subtitle,
  eyebrow,
}: {
  title: string
  subtitle?: string
  eyebrow?: string
}) {
  return (
    <div className="page-title">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
  )
}

export function EmptyState({
  icon = "box",
  title,
  text,
  action,
  onAction,
}: {
  icon?: string
  title: string
  text: string
  action?: string
  onAction?: () => void
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon name={icon} />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && (
        <Button variant="secondary" onClick={onAction}>
          {action}
          <Icon name="arrow" />
        </Button>
      )}
    </div>
  )
}

export function Segments({
  options,
  value,
  onChange,
}: {
  options: string[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="segments" role="tablist">
      {options.map((option) => (
        <button
          role="tab"
          aria-selected={value === option}
          className={value === option ? "selected" : ""}
          key={option}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  )
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: () => void
  label: string
}) {
  return (
    <button
      className={`toggle ${checked ? "on" : ""}`}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
    >
      <span />
    </button>
  )
}
