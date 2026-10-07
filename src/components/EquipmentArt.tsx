import { useId } from "react"

export default function EquipmentArt({
  type = "wrench",
  className = "",
}: {
  type?: string
  className?: string
}) {
  const uid = useId().replace(/:/g, "")
  const metal = `${uid}-metal`
  const dark = `${uid}-dark`
  const blue = `${uid}-blue`
  return (
    <svg
      className={`equipment-art ${className}`}
      viewBox="0 0 240 200"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={metal}
          x1="60"
          y1="30"
          x2="170"
          y2="150"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#F1F3F7" />
          <stop offset=".28" stopColor="#9CA9BC" />
          <stop offset=".46" stopColor="#E6EAF0" />
          <stop offset=".62" stopColor="#6F7D92" />
          <stop offset="1" stopColor="#CFD6E0" />
        </linearGradient>
        <linearGradient
          id={dark}
          x1="75"
          y1="30"
          x2="170"
          y2="170"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#3A4658" />
          <stop offset=".4" stopColor="#202D42" />
          <stop offset="1" stopColor="#0B1526" />
        </linearGradient>
        <linearGradient
          id={blue}
          x1="65"
          y1="40"
          x2="170"
          y2="170"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#547FC1" />
          <stop offset="1" stopColor="#173D7A" />
        </linearGradient>
        <filter
          id={`${uid}-shadow`}
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
        >
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <ellipse
        cx="122"
        cy="169"
        rx="64"
        ry="10"
        fill="#142742"
        opacity=".13"
        filter={`url(#${uid}-shadow)`}
      />
      {type === "wrench" && (
        <g transform="rotate(-32 120 100)">
          <rect
            x="109"
            y="53"
            width="16"
            height="113"
            rx="5"
            fill={`url(#${metal})`}
          />
          <path d="M107 106h20v57c0 8-20 8-20 0Z" fill={`url(#${dark})`} />
          <rect
            x="105"
            y="100"
            width="24"
            height="32"
            rx="5"
            fill={`url(#${blue})`}
          />
          <rect x="109" y="105" width="16" height="12" rx="2" fill="#AFCEBE" />
          <text
            x="117"
            y="114"
            textAnchor="middle"
            fill="#1A332C"
            fontSize="7"
            fontFamily="monospace"
          >
            24.5
          </text>
          <circle cx="112" cy="123" r="1.5" fill="#D4DCE5" />
          <circle cx="121" cy="123" r="1.5" fill="#D4DCE5" />
          <path
            d="M104 44c0-8 4-13 13-13h4c9 0 13 5 13 13v12c0 8-5 13-13 13h-4c-9 0-13-5-13-13Z"
            fill={`url(#${metal})`}
          />
          <circle cx="119" cy="44" r="9" fill={`url(#${dark})`} />
          <circle cx="119" cy="44" r="5.5" fill={`url(#${metal})`} />
          <path d="M114 38h10v12h-10Z" fill="#2B3543" />
          <path
            d="M111 140h12m-12 6h12m-12 6h12m-12 6h12"
            stroke="#65738A"
            strokeWidth="1"
            opacity=".5"
          />
          <path
            d="M111 69v28"
            stroke="#FFF"
            strokeOpacity=".65"
            strokeWidth="2"
          />
        </g>
      )}
      {type === "drill" && (
        <g transform="rotate(-12 120 100)">
          <path d="M62 44h86l13 10v44l-15 9H83L62 91Z" fill={`url(#${blue})`} />
          <path d="M140 43h22l8 13v36l-10 12h-20Z" fill={`url(#${dark})`} />
          <path d="M163 56h21v36h-21Z" fill={`url(#${metal})`} />
          <path d="M184 67h21v13h-21Z" fill={`url(#${dark})`} />
          <path d="M88 101h44l-6 45H96Z" fill={`url(#${dark})`} />
          <path d="M91 137h42v13H91Z" fill={`url(#${blue})`} />
          <path d="M82 146h62v23H82Z" fill={`url(#${dark})`} />
          <path d="M83 147h60v5H83Z" fill="#5A6B81" />
          <rect x="76" y="56" width="42" height="20" rx="3" fill="#142849" />
          <text
            x="97"
            y="69"
            fill="#C8D5E5"
            fontSize="8"
            textAnchor="middle"
            fontWeight="600"
          >
            18V
          </text>
          <path d="M68 83h57m-52 5h45" stroke="#6487BA" strokeWidth="2" />
          <path d="M116 104h14v13h-14" fill="#5E6C80" />
        </g>
      )}
      {type === "meter" && (
        <g transform="rotate(12 120 100)">
          <rect
            x="74"
            y="26"
            width="91"
            height="145"
            rx="14"
            fill={`url(#${blue})`}
          />
          <rect
            x="82"
            y="31"
            width="74"
            height="134"
            rx="9"
            fill={`url(#${dark})`}
          />
          <rect x="89" y="42" width="61" height="36" rx="4" fill="#BACDBD" />
          <text
            x="120"
            y="66"
            fill="#283D31"
            fontSize="22"
            fontFamily="monospace"
            textAnchor="middle"
          >
            230.4
          </text>
          <circle cx="120" cy="116" r="26" fill="#566379" />
          <circle cx="120" cy="116" r="20" fill={`url(#${dark})`} />
          <rect
            x="116"
            y="98"
            width="8"
            height="31"
            rx="3"
            fill="#8792A1"
            transform="rotate(-35 120 116)"
          />
          <circle cx="97" cy="151" r="5" fill="#243349" />
          <circle cx="121" cy="151" r="5" fill="#B94949" />
          <circle cx="143" cy="151" r="5" fill="#243349" />
          <path d="M95 84h9m7 0h9m7 0h9" stroke="#8694A8" strokeWidth="2" />
        </g>
      )}
      {type === "gloves" && (
        <g transform="rotate(-15 120 100)">
          <path
            d="M69 122 53 80c-4-11 10-14 14-5l9 21-10-52c-2-10 12-13 14-3l10 47-2-59c0-11 15-11 15 0l2 58 8-51c2-10 16-8 15 3l-6 57 10-26c5-10 18-4 13 7l-20 60-1 25H79Z"
            fill={`url(#${dark})`}
          />
          <path d="M69 120h58l-3 40H79Z" fill={`url(#${blue})`} />
          <path d="M82 110h37M82 115h35" stroke="#71829A" strokeWidth="2" />
          <path
            d="m140 74 17-16c7-7 16 2 9 9l-15 19 31-8c10-3 14 10 4 13l-32 12 30 2c11 1 9 15-1 15l-32 1 27 11c10 4 4 16-6 12l-31-10 15 12c8 7-1 18-9 12l-32-22-15-21Z"
            fill="#647185"
            opacity=".75"
          />
        </g>
      )}
      {type === "helmet" && (
        <g>
          <path
            d="M56 125c0-53 28-86 65-86s65 33 65 86Z"
            fill={`url(#${metal})`}
          />
          <path d="M113 40h17v78h-17Z" fill="#E6EAF0" />
          <path
            d="M44 122c0-6 8-9 17-9h123c9 0 17 3 17 9v13H44Z"
            fill="#A5B1C2"
          />
          <path d="M61 135h122" stroke="#708097" strokeWidth="4" />
          <path
            d="M85 67c-13 12-19 25-20 43"
            stroke="#FFFFFF"
            strokeOpacity=".6"
            strokeWidth="5"
          />
        </g>
      )}
      {type === "machine" && (
        <g>
          <path
            d="m60 20 104-9 25 14v141l-25 15-104-8Z"
            fill={`url(#${dark})`}
          />
          <path d="m164 11 25 14v141l-25 15Z" fill="#0C1930" />
          <path d="M60 20 164 11v170l-104-8Z" fill={`url(#${blue})`} />
          <path d="m69 31 83-7v110l-83-2Z" fill="#111D2F" />
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2].map((col) => (
              <g key={`${row}-${col}`}>
                <path
                  d={`M${74 + col * 25} ${40 + row * 23}h20v18h-20Z`}
                  fill="#25364E"
                  stroke="#475C7A"
                  strokeWidth=".7"
                />
                <path
                  d={`M${82 + col * 25} ${46 + row * 23}h6v8h-6Z`}
                  fill={row === 0 ? "#B6C5D8" : "#667E9F"}
                />
                <circle
                  cx={89 + col * 25}
                  cy={55 + row * 23}
                  r="1"
                  fill="#8DACD6"
                />
              </g>
            )),
          )}
          <path d="m72 142 75 2v18l-75-3Z" fill="#0D1B30" />
          <path d="M83 147h50" stroke="#405574" />
          <path d="M157 58h6v42h-6Z" fill="#9CAFC6" />
          <rect x="157" y="65" width="6" height="11" fill="#8FB5DD" />
          <text
            x="81"
            y="29"
            fill="#CED9EB"
            fontSize="5"
            fontFamily="sans-serif"
          >
            ioVend
          </text>
          <path d="M71 173v7m81-1v7" stroke="#1A2537" strokeWidth="6" />
          <path d="m66 22 95-8" stroke="#99B4D9" strokeOpacity=".7" />
        </g>
      )}
    </svg>
  )
}
