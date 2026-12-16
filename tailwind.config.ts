import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/components/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/app/**/*.{js,ts,jsx,tsx,mdx}",
	],
	theme: {
		extend: {
			// ── All colors reference CSS variables defined in globals.css ──
			colors: {
				background: "var(--background)",
				foreground: "var(--foreground)",

				card: {
					DEFAULT: "var(--card)",
					foreground: "var(--card-foreground)",
				},
				popover: {
					DEFAULT: "var(--popover)",
					foreground: "var(--popover-foreground)",
				},
				primary: {
					DEFAULT: "var(--primary)",
					hover: "var(--primary-hover)",
					light: "var(--primary-light)",
					foreground: "var(--primary-foreground)",
				},
				secondary: {
					DEFAULT: "var(--secondary)",
					foreground: "var(--secondary-foreground)",
				},
				muted: {
					DEFAULT: "var(--muted)",
					foreground: "var(--muted-foreground)",
				},
				accent: {
					DEFAULT: "var(--accent)",
					foreground: "var(--accent-foreground)",
				},
				destructive: {
					DEFAULT: "var(--destructive)",
					foreground: "var(--destructive-foreground)",
					// crm-red-soft/-border are the real, theme-reactive tint pair
					// already used by Badge/Button — not an hsl() var, so no wrapper.
					bg: "var(--crm-red-soft)",
					border: "var(--crm-red-border)",
				},
				border: "var(--border)",
				input: "var(--input)",
				ring: "var(--ring)",

				// ── Text hierarchy ──
				// Corrected: aliases the real, already-wired --crm-text-secondary
				// (used today only via ad-hoc arbitrary-value classes) as a proper
				// Tailwind color token, instead of a separate/dead --text-secondary.
				text: {
					secondary: "var(--crm-text-secondary)",
					tertiary: "var(--crm-text-tertiary)",
				},

				// ── Surface elevation ──
				// Corrected: --crm-surface-2 is the real elevated tier in this
				// system (surface-1 = base card, 2 = hover/elevated, 3 = popover).
				surface: {
					elevated: "var(--crm-surface-2)",
					popover: "var(--crm-surface-3)",
				},

				// ── Semantic: success / warning / info ──
				// Corrected: aliases the pre-existing --crm-green/-amber/-blue
				// (+ -soft/-border) tokens under a semantic naming scheme, instead
				// of inventing a second, parallel color system. Same DEFAULT/bg/
				// border shape as `destructive` above.
				success: {
					DEFAULT: "var(--crm-green)",
					bg: "var(--crm-green-soft)",
					border: "var(--crm-green-border)",
					"on-dark": "var(--crm-green-on-dark)",
				},
				warning: {
					DEFAULT: "var(--crm-amber)",
					bg: "var(--crm-amber-soft)",
					border: "var(--crm-amber-border)",
				},
				info: {
					DEFAULT: "var(--crm-blue)",
					bg: "var(--crm-blue-soft)",
					border: "var(--crm-blue-border)",
				},

				// ── Shell (topbar / sidebar) ─────────────────────
				shell: {
					text: "var(--crm-shell-text)",
					dim: "var(--crm-shell-text-dim)",
					muted: "var(--crm-shell-text-muted)",
					faint: "var(--crm-shell-text-faint)",
					hover: "var(--crm-shell-hover)",
					active: "var(--crm-shell-active)",
					border: "var(--crm-shell-border)",
					input: "var(--crm-shell-input)",
					"input-focus": "var(--crm-shell-input-focus)",
					pill: "var(--crm-shell-pill-bg)",
					"pill-text": "var(--crm-shell-pill-text)",
					bg: "var(--crm-shell-bg)",
				},
				// Selected controls: checkbox, toggle, page number, date, filter chip
				selected: {
					DEFAULT: "var(--crm-selected)",
					foreground: "var(--crm-selected-foreground)",
				},
				// WhatsApp actions only
				whatsapp: "var(--crm-whatsapp)",
				coral: {
					50: "var(--crm-coral-50)",
					100: "var(--crm-coral-100)",
					500: "var(--crm-coral-500)",
					600: "var(--crm-coral-600)",
					700: "var(--crm-coral-700)",
				},
				brand: {
					DEFAULT: "var(--crm-primary)",
					hover: "var(--crm-primary-hover)",
					soft: "var(--crm-accent-soft)",
				},
				link: "var(--crm-link)",
				facebook: "var(--crm-facebook)",
				purple: {
					DEFAULT: "var(--crm-purple)",
					bg: "var(--crm-purple-soft)",
					border: "var(--crm-purple-border)",
				},
				cyan: {
					DEFAULT: "var(--crm-cyan)",
					bg: "var(--crm-cyan-soft)",
					border: "var(--crm-cyan-border)",
				},
				// ── Chart tokens ─────────────────────────────────
				chart: {
					"1": "hsl(var(--chart-1))",
					"2": "hsl(var(--chart-2))",
					"3": "hsl(var(--chart-3))",
					"4": "hsl(var(--chart-4))",
					"5": "hsl(var(--chart-5))",
				},
					// ── Crm colors ────────────────────────────────
				crm: {
					bg: '#0f0f0f',
					's1': '#161616',
					's2': '#1c1c1c',
					's3': '#242424',
					's4': '#2e2e2e',
					accent: '#6b5ce7',
					green: '#3ecf8e',
					amber: '#f59e0b',
					red: '#ef4444',
					blue: '#3b82f6',
					't1': '#e8e8e6',
					't2': '#8a8a85',
					't3': '#5a5a56',
					// Brand navy button tokens — sourced from CSS vars so they
					// stay in sync if the CSS var value ever changes.
					'btn-primary': 'var(--crm-btn-primary-bg)',
					'btn-primary-hover': '#162152',
				}

			},

			// Red as *text* needs its own shade to stay readable in both themes.
			textColor: {
				primary: { DEFAULT: "var(--crm-accent-text)", foreground: "var(--primary-foreground)" },
				brand: { DEFAULT: "var(--crm-accent-text)" },
			},

			// ── Border width ──────────────────────────────────
			borderWidth: {
				'thin': '0.5px',
			},

			// ── Font sizes ────────────────────────────────────
			fontSize: {
				// Scale: 24, 20, 16, 14, 12. Nothing below 12px.
				'label': ['12px', { fontWeight: '600', letterSpacing: '0.04em' }],
				'body-sm': ['12px', '1.5'],
				'body-md': ['12px', '1.5'],
				'body-lg': ['14px', '1.5'],
				'heading-sm': ['14px', { fontWeight: '500' }],
				'heading-lg': ['16px', { fontWeight: '500' }],
				'display': ['20px', { fontWeight: '600', letterSpacing: '-0.01em' }],
				// For stat-card figures; mirrors .text-stat-value in styles/globals.css.
				'stat-value': ['24px', { fontWeight: '600', letterSpacing: '-0.01em' }],
				'page-title': ['24px', { lineHeight: '1.2', fontWeight: '600', letterSpacing: '-0.01em' }],
				'caption': ['12px', { lineHeight: '1.4' }],
				'micro': ['12px', { lineHeight: '1.3' }],
			},

			// ── Border radius ─────────────────────────────────
			borderRadius: {
				// 6px controls, 10px panels
				sm: "var(--r-xs)",
				md: "var(--r-sm)",
				lg: "var(--r-md)",
				xl: "var(--r-lg)",
				"2xl": "var(--r-xl)",
				'crm-xs': '3px',
				'crm-sm': '5px',
				'crm-md': '7px',
				'crm-lg': '10px',
				'crm-xl': '14px',
			},

			// ── Typography ────────────────────────────────────
			fontFamily: {
				// One family (IBM Plex Sans, loaded in app/layout.tsx). The other
				// names are kept so existing classes keep working.
				sans: ["var(--font-app)"],
				nav: ["var(--font-app)"],
				heading: ["var(--font-app)"],
				display: ["var(--font-app)"],
				jakarta: ["var(--font-app)"],
				inter: ["var(--font-app)"],
				poppins: ["var(--font-app)"],
				figtree: ["var(--font-app)"],
				satoshi: ["var(--font-app)"],
			},

			// ── Box shadows ───────────────────────────────────
			// card/card-md now source from CSS vars (styles/globals.css) so both
			// automatically pick up the dark-mode inset-highlight override —
			// rgba-black shadows are invisible against near-black surfaces.
			boxShadow: {
				card: "var(--shadow-card)",
				"card-md": "var(--shadow-card-md)",
				"primary-glow": "0 4px 14px rgba(99,102,241,0.25)",
				"2xs": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
			},

			// ── Keyframes ─────────────────────────────────────
			keyframes: {
				"accordion-down": {
					from: { height: "0" },
					to: { height: "var(--radix-accordion-content-height)" },
				},
				"accordion-up": {
					from: { height: "var(--radix-accordion-content-height)" },
					to: { height: "0" },
				},
				"fade-in": {
					from: { opacity: "0", transform: "translateY(4px)" },
					to: { opacity: "1", transform: "translateY(0)" },
				},
				"slide-in-right": {
					from: { opacity: "0", transform: "translateX(12px)" },
					to: { opacity: "1", transform: "translateX(0)" },
				},
			},
			animation: {
				"accordion-down": "accordion-down 0.2s ease-out",
				"accordion-up": "accordion-up 0.2s ease-out",
				"fade-in": "fade-in 0.25s ease-out",
				"slide-in-right": "slide-in-right 0.2s ease-out",
			},
		},
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
