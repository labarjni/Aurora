/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                nord: {
                    bg: '#2E3440',
                    panel: '#3B4252',
                    text: '#E5E9F0',
                    muted: '#81A1C1',
                    accent: '#88C0D0',
                    error: '#BF616A',
                    success: '#A3BE8C',
                },
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
            },
        },
    },
    plugins: [],
}