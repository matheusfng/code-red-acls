import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				'light-primary': '#00668A',
				'light-on-primary': '#FFFFFF',
				'light-primary-container': '#2CCBFF',
				'light-on-primary-container': '#00354A',
				'light-secondary': '#855300',
				'light-on-secondary': '#FFFFFF',
				'light-secondary-container': '#FFB341',
				'light-on-secondary-container': '#472A00',
				'light-tertiary': '#006C49',
				'light-on-tertiary': '#FFFFFF',
				'light-tertiary-container': '#22D36E',
				'light-on-tertiary-container': '#003824',
				'light-error': '#BA1A1A',
				'light-on-error': '#FFFFFF',
				'light-error-container': '#FFDAD6',
				'light-on-error-container': '#93000A',
				'light-background': '#F9F9FF',
				'light-on-background': '#191C21',
				'light-surface': '#F9F9FF',
				'light-surface-container-lowest': '#FFFFFF',
				'light-surface-container-low': '#F2F3FB',
				'light-surface-container': '#ECEDF5',
				'light-surface-container-high': '#E6E8EF',
				'light-surface-container-highest': '#E1E2EA',
				'light-on-surface': '#191C21',
				'light-on-surface-variant': '#3E484F',
				'light-outline': '#6E7980',
				'light-outline-variant': '#BDC8D1',
				'dark-primary': 'hsl(var(--dark-primary) / <alpha-value>)',
				'dark-on-primary': 'hsl(var(--dark-on-primary) / <alpha-value>)',
				'dark-primary-container': 'hsl(var(--dark-primary-container) / <alpha-value>)',
				'dark-on-primary-container': 'hsl(var(--dark-on-primary-container) / <alpha-value>)',
				'dark-secondary': 'hsl(var(--dark-secondary) / <alpha-value>)',
				'dark-on-secondary': 'hsl(var(--dark-on-secondary) / <alpha-value>)',
				'dark-secondary-container': 'hsl(var(--dark-secondary-container) / <alpha-value>)',
				'dark-on-secondary-container': 'hsl(var(--dark-on-secondary-container) / <alpha-value>)',
				'dark-tertiary': 'hsl(var(--dark-tertiary) / <alpha-value>)',
				'dark-on-tertiary': 'hsl(var(--dark-on-tertiary) / <alpha-value>)',
				'dark-tertiary-container': 'hsl(var(--dark-tertiary-container) / <alpha-value>)',
				'dark-on-tertiary-container': 'hsl(var(--dark-on-tertiary-container) / <alpha-value>)',
				'dark-error': 'hsl(var(--dark-error) / <alpha-value>)',
				'dark-on-error': 'hsl(var(--dark-on-error) / <alpha-value>)',
				'dark-error-container': 'hsl(var(--dark-error-container) / <alpha-value>)',
				'dark-on-error-container': 'hsl(var(--dark-on-error-container) / <alpha-value>)',
				'dark-background': 'hsl(var(--dark-background) / <alpha-value>)',
				'dark-on-background': 'hsl(var(--dark-on-background) / <alpha-value>)',
				'dark-surface': 'hsl(var(--dark-surface) / <alpha-value>)',
				'dark-surface-container-lowest': 'hsl(var(--dark-surface-container-lowest) / <alpha-value>)',
				'dark-surface-container-low': 'hsl(var(--dark-surface-container-low) / <alpha-value>)',
				'dark-surface-container': 'hsl(var(--dark-surface-container) / <alpha-value>)',
				'dark-surface-container-high': 'hsl(var(--dark-surface-container-high) / <alpha-value>)',
				'dark-surface-container-highest': 'hsl(var(--dark-surface-container-highest) / <alpha-value>)',
				'dark-on-surface': 'hsl(var(--dark-on-surface) / <alpha-value>)',
				'dark-on-surface-variant': 'hsl(var(--dark-on-surface-variant) / <alpha-value>)',
				'dark-outline': 'hsl(var(--dark-outline) / <alpha-value>)',
				'dark-outline-variant': 'hsl(var(--dark-outline-variant) / <alpha-value>)',
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				// Medical Emergency Colors
				emergency: {
					DEFAULT: 'hsl(var(--emergency))',
					foreground: 'hsl(var(--emergency-foreground))'
				},
				warning: {
					DEFAULT: 'hsl(var(--warning))',
					foreground: 'hsl(var(--warning-foreground))'
				},
				success: {
					DEFAULT: 'hsl(var(--success))',
					foreground: 'hsl(var(--success-foreground))'
				},
				info: {
					DEFAULT: 'hsl(var(--info))',
					foreground: 'hsl(var(--info-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				}
			},
			borderRadius: {
				'sm': '6px',
				'DEFAULT': '10px',
				'md': '12px',
				'lg': '16px',
				'xl': '24px',
				'full': '9999px',
			},
			spacing: {
				'gutter-xs': '4px',
				'gutter-sm': '8px',
				'gutter-md': '12px',
				'gutter-lg': '16px',
				'gutter-xl': '24px',
				'section': '32px',
				'page-margin': '16px',
			},
			fontFamily: {
				sans: ['"Instrument Sans"', 'sans-serif'],
				'display': ['"Source Code Pro"', 'sans-serif'],
				'headline': ['"Wix Madefor Display"', 'sans-serif'],
				'title': ['"Instrument Sans"', 'sans-serif'],
				'body': ['"Instrument Sans"', 'sans-serif'],
				'label': ['"Instrument Sans"', 'sans-serif'],
				'mono': ['"Source Code Pro"', 'monospace'],
			},
			fontSize: {
				'display-lg': ['56px', { lineHeight: '60px', letterSpacing: '-1.5px', fontWeight: '700' }],
				'display-lg-mobile': ['32px', { lineHeight: '36px', letterSpacing: '-0.75px', fontWeight: '700' }],
				'headline-lg': ['28px', { lineHeight: '34px', letterSpacing: '-0.4px', fontWeight: '700' }],
				'headline-md': ['20px', { lineHeight: '26px', letterSpacing: '-0.2px', fontWeight: '600' }],
				'title-md': ['16px', { lineHeight: '22px', letterSpacing: '0px', fontWeight: '600' }],
				'body-md': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '500' }],
				'label-lg': ['15px', { lineHeight: '20px', letterSpacing: '0.2px', fontWeight: '700' }],
				'label-sm': ['11px', { lineHeight: '14px', letterSpacing: '0.6px', fontWeight: '700' }],
				'mono-md': ['18px', { lineHeight: '22px', letterSpacing: '0px', fontWeight: '700' }],
			},
			transitionDuration: {
				'state-change': '80ms',
				'surface-enter': '220ms',
				'surface-exit': '140ms',
			},
			transitionDelay: {
				'state-change': '0ms',
				'surface-enter': '0ms',
				'surface-exit': '0ms',
			},
			transitionTimingFunction: {
				'state-change': 'ease-out',
				'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
				'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				},
				'pulse-emergency': {
					'0%, 100%': {
						opacity: '1',
						transform: 'scale(1)'
					},
					'50%': {
						opacity: '0.8',
						transform: 'scale(1.05)'
					}
				},
				'heartbeat': {
					'0%, 100%': {
						transform: 'scale(1)'
					},
					'50%': {
						transform: 'scale(1.3)'
					}
				},
				'fade-in': {
					'0%': {
						opacity: '0',
						transform: 'translateY(10px)'
					},
					'100%': {
						opacity: '1',
						transform: 'translateY(0)'
					}
				},
				'alert-blink': {
					'0%, 100%': {
						opacity: '1'
					},
					'50%': {
						opacity: '0.45'
					}
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'pulse-emergency': 'pulse-emergency 1s ease-in-out infinite',
				'heartbeat': 'heartbeat 0.545s ease-in-out',
				'fade-in': 'fade-in 0.3s ease-out',
				'alert-blink': 'alert-blink 0.8s ease-in-out infinite'
			}
		}
	},
	plugins: [animate],
} satisfies Config;
