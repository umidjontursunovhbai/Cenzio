/* Cenzio mockup: iOS shell. window.App (navigation, presentation, alerts, theme) and window.UI (helpers).
   See CONTRACT.md for the API. Vanilla JS, no modules, works from file://. */
(function () {
  'use strict';

// Heroicons v2 outline 24 (MIT). Built from SmartSpend/Assets.xcassets/HeroIcons plus the missing ones.
var HERO = {"academic-cap":"<path d=\"M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5\"/>","adjustments-horizontal":"<path d=\"M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75\"/>","archive-box-arrow-down":"<path d=\"m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0-3-3m3 3 3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z\"/>","archive-box-x-mark":"<path d=\"m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5m6 4.125 2.25 2.25m0 0 2.25 2.25M12 13.875l2.25-2.25M12 13.875l-2.25 2.25M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z\"/>","archive-box":"<path d=\"m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z\"/>","arrow-down-tray":"<path d=\"M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3\"/>","arrow-left":"<path d=\"M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18\"/>","arrow-path":"<path d=\"M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99\"/>","arrow-right":"<path d=\"M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3\"/>","arrow-trending-down":"<path d=\"M2.25 6 9 12.75l4.286-4.286a11.948 11.948 0 0 1 4.306 6.43l.776 2.898m0 0 3.182-5.511m-3.182 5.51-5.511-3.181\"/>","arrow-trending-up":"<path d=\"M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941\"/>","arrow-up-tray":"<path d=\"M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5\"/>","arrows-right-left":"<path d=\"M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5\"/>","banknotes":"<path d=\"M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z\"/>","beaker":"<path d=\"M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0 1 12 15a9.065 9.065 0 0 0-6.23-.693L5 14.5m14.8.8 1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0 1 12 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5\"/>","bolt":"<path d=\"m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z\"/>","book-open":"<path d=\"M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25\"/>","briefcase":"<path d=\"M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 0 0 .75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 0 0-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0 1 12 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 0 1-.673-.38m0 0A2.18 2.18 0 0 1 3 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 0 1 3.413-.387m7.5 0V5.25A2.25 2.25 0 0 0 13.5 3h-3a2.25 2.25 0 0 0-2.25 2.25v.894m7.5 0a48.667 48.667 0 0 0-7.5 0M12 12.75h.008v.008H12v-.008Z\"/>","building-library":"<path d=\"M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0 0 12 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75Z\"/>","building-office":"<path d=\"M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21\"/>","building-storefront":"<path d=\"M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 0 0 3.75-.615A2.993 2.993 0 0 0 9.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 0 0 2.25 1.016c.896 0 1.7-.393 2.25-1.015a3.001 3.001 0 0 0 3.75.614m-16.5 0a3.004 3.004 0 0 1-.621-4.72l1.189-1.19A1.5 1.5 0 0 1 5.378 3h13.243a1.5 1.5 0 0 1 1.06.44l1.19 1.189a3 3 0 0 1-.621 4.72M6.75 18h3.75a.75.75 0 0 0 .75-.75V13.5a.75.75 0 0 0-.75-.75H6.75a.75.75 0 0 0-.75.75v3.75c0 .414.336.75.75.75Z\"/>","cake":"<path d=\"M12 8.25v-1.5m0 1.5c-1.355 0-2.697.056-4.024.166C6.845 8.51 6 9.473 6 10.608v2.513m6-4.871c1.355 0 2.697.056 4.024.166C17.155 8.51 18 9.473 18 10.608v2.513M15 8.25v-1.5m-6 1.5v-1.5m12 9.75-1.5.75a3.354 3.354 0 0 1-3 0 3.354 3.354 0 0 0-3 0 3.354 3.354 0 0 1-3 0 3.354 3.354 0 0 0-3 0 3.354 3.354 0 0 1-3 0L3 16.5m15-3.379a48.474 48.474 0 0 0-6-.371c-2.032 0-4.034.126-6 .371m12 0c.39.049.777.102 1.163.16 1.07.16 1.837 1.094 1.837 2.175v5.169c0 .621-.504 1.125-1.125 1.125H4.125A1.125 1.125 0 0 1 3 20.625v-5.17c0-1.08.768-2.014 1.837-2.174A47.78 47.78 0 0 1 6 13.12M12.265 3.11a.375.375 0 1 1-.53 0L12 2.845l.265.265Zm-3 0a.375.375 0 1 1-.53 0L9 2.845l.265.265Zm6 0a.375.375 0 1 1-.53 0L15 2.845l.265.265Z\"/>","calendar-date-range":"<path d=\"M6.75 2.994v2.25m10.5-2.25v2.25m-14.252 13.5V7.491a2.25 2.25 0 0 1 2.25-2.25h13.5a2.25 2.25 0 0 1 2.25 2.25v11.251m-18 0a2.25 2.25 0 0 0 2.25 2.25h13.5a2.25 2.25 0 0 0 2.25-2.25m-18 0v-7.5a2.25 2.25 0 0 1 2.25-2.25h13.5a2.25 2.25 0 0 1 2.25 2.25v7.5m-6.75-6h2.25m-9 2.25h4.5m.002-2.25h.005v.006H12v-.006Zm-.001 4.5h.006v.006h-.006v-.005Zm-2.25.001h.005v.006H9.75v-.006Zm-2.25 0h.005v.005h-.006v-.005Zm6.75-2.247h.005v.005h-.005v-.005Zm0 2.247h.006v.006h-.006v-.006Zm2.25-2.248h.006V15H16.5v-.005Z\"/>","calendar-days":"<path d=\"M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5m-9-6h.008v.008H12v-.008ZM12 15h.008v.008H12V15Zm0 2.25h.008v.008H12v-.008ZM9.75 15h.008v.008H9.75V15Zm0 2.25h.008v.008H9.75v-.008ZM7.5 15h.008v.008H7.5V15Zm0 2.25h.008v.008H7.5v-.008Zm6.75-4.5h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V15Zm0 2.25h.008v.008h-.008v-.008Zm2.25-4.5h.008v.008H16.5v-.008Zm0 2.25h.008v.008H16.5V15Z\"/>","calendar":"<path d=\"M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5\"/>","chart-bar":"<path d=\"M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z\"/>","chart-pie":"<path d=\"M10.5 6a7.5 7.5 0 1 0 7.5 7.5h-7.5V6Z\"/> <path d=\"M13.5 10.5H21A7.5 7.5 0 0 0 13.5 3v7.5Z\"/>","check-badge":"<path d=\"M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z\"/>","check-circle":"<path d=\"M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z\"/>","check":"<path d=\"m4.5 12.75 6 6 9-13.5\"/>","chevron-left":"<path d=\"M15.75 19.5 8.25 12l7.5-7.5\"/>","chevron-right":"<path d=\"m8.25 4.5 7.5 7.5-7.5 7.5\"/>","cog-6-tooth":"<path d=\"M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z\"/> <path d=\"M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z\"/>","credit-card":"<path d=\"M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z\"/>","document-plus":"<path d=\"M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z\"/>","document-text":"<path d=\"M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z\"/>","envelope":"<path d=\"M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75\"/>","eye":"<path d=\"M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z\"/> <path d=\"M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z\"/>","fire":"<path d=\"M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z\"/> <path d=\"M12 18a3.75 3.75 0 0 0 .495-7.468 5.99 5.99 0 0 0-1.925 3.547 5.975 5.975 0 0 1-2.133-1.001A3.75 3.75 0 0 0 12 18Z\"/>","flag":"<path d=\"M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5\"/>","funnel":"<path d=\"M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z\"/>","gift":"<path d=\"M20.625 11.505v8.25a1.5 1.5 0 0 1-1.5 1.5H4.875a1.5 1.5 0 0 1-1.5-1.5v-8.25m8.25-6.375A2.625 2.625 0 1 0 9 7.755h2.625m0-2.625v2.625m0-2.625a2.625 2.625 0 1 1 2.625 2.625h-2.625m0 0v13.5M3 11.505h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.622-.504-1.125-1.125-1.125H3c-.621 0-1.125.503-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z\"/>","hand-raised":"<path d=\"M10.05 4.575a1.575 1.575 0 1 0-3.15 0v3m3.15-3v-1.5a1.575 1.575 0 0 1 3.15 0v1.5m-3.15 0 .075 5.925m3.075.75V4.575m0 0a1.575 1.575 0 0 1 3.15 0V15M6.9 7.575a1.575 1.575 0 1 0-3.15 0v8.175a6.75 6.75 0 0 0 6.75 6.75h2.018a5.25 5.25 0 0 0 3.712-1.538l1.732-1.732a5.25 5.25 0 0 0 1.538-3.712l.003-2.024a.668.668 0 0 1 .198-.471 1.575 1.575 0 1 0-2.228-2.228 3.818 3.818 0 0 0-1.12 2.687M6.9 7.575V12m6.27 4.318A4.49 4.49 0 0 1 16.35 15m.002 0h-.002\"/>","heart":"<path d=\"M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z\"/>","home":"<path d=\"m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25\"/>","information-circle":"<path d=\"m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z\"/>","list-bullet":"<path d=\"M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z\"/>","magnifying-glass":"<path d=\"m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z\"/>","musical-note":"<path d=\"m9 9 10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z\"/>","paint-brush":"<path d=\"M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.4 2.245 4.5 4.5 0 0 0 8.4-2.245c0-.399-.078-.78-.22-1.128Zm0 0a15.998 15.998 0 0 0 3.388-1.62m-5.043-.025a15.994 15.994 0 0 1 1.622-3.395m3.42 3.42a15.995 15.995 0 0 0 4.764-4.648l3.876-5.814a1.151 1.151 0 0 0-1.597-1.597L14.146 6.32a15.996 15.996 0 0 0-4.649 4.763m3.42 3.42a6.776 6.776 0 0 0-3.42-3.42\"/>","pencil":"<path d=\"m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125\"/>","phone":"<path d=\"M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z\"/>","plus":"<path d=\"M12 4.5v15m7.5-7.5h-15\"/>","scissors":"<path d=\"m7.848 8.25 1.536.887M7.848 8.25a3 3 0 1 1-5.196-3 3 3 0 0 1 5.196 3Zm1.536.887a2.165 2.165 0 0 1 1.083 1.839c.005.351.054.695.14 1.024M9.384 9.137l2.077 1.199M7.848 15.75l1.536-.887m-1.536.887a3 3 0 1 1-5.196 3 3 3 0 0 1 5.196-3Zm1.536-.887a2.165 2.165 0 0 0 1.083-1.838c.005-.352.054-.695.14-1.025m-1.223 2.863 2.077-1.199m0-3.328a4.323 4.323 0 0 1 2.068-1.379l5.325-1.628a4.5 4.5 0 0 1 2.48-.044l.803.215-7.794 4.5m-2.882-1.664A4.33 4.33 0 0 0 10.607 12m3.736 0 7.794 4.5-.802.215a4.5 4.5 0 0 1-2.48-.043l-5.326-1.629a4.324 4.324 0 0 1-2.068-1.379M14.343 12l-2.882 1.664\"/>","shopping-bag":"<path d=\"M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z\"/>","shopping-cart":"<path d=\"M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z\"/>","sparkles":"<path d=\"M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z\"/>","star":"<path d=\"M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z\"/>","tag":"<path d=\"M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3Z\"/> <path d=\"M6 6h.008v.008H6V6Z\"/>","ticket":"<path d=\"M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 0 1 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 0 1 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z\"/>","trash":"<path d=\"m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0\"/>","truck":"<path d=\"M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12\"/>","wallet":"<path d=\"M21 12a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m18 0v6a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 9m18 0V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v3\"/>","wifi":"<path d=\"M8.288 15.038a5.25 5.25 0 0 1 7.424 0M5.106 11.856c3.807-3.808 9.98-3.808 13.788 0M1.924 8.674c5.565-5.565 14.587-5.565 20.152 0M12.53 18.22l-.53.53-.53-.53a.75.75 0 0 1 1.06 0Z\"/>","wrench":"<path d=\"M21.75 6.75a4.5 4.5 0 0 1-4.884 4.484c-1.076-.091-2.264.071-2.95.904l-7.152 8.684a2.548 2.548 0 1 1-3.586-3.586l8.684-7.152c.833-.686.995-1.874.904-2.95a4.5 4.5 0 0 1 6.336-4.486l-3.276 3.276a3.004 3.004 0 0 0 2.25 2.25l3.276-3.276c.256.565.398 1.192.398 1.852Z\"/> <path d=\"M4.867 19.125h.008v.008h-.008v-.008Z\"/>","x-mark":"<path d=\"M6 18 18 6M6 6l12 12\"/>","microphone":"<path d=\"M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z\"/>","camera":"<path d=\"M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z\"/><path d=\"M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z\"/>","bell":"<path d=\"M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0\"/>","cloud":"<path d=\"M2.25 15a4.5 4.5 0 0 0 4.5 4.5H18a3.75 3.75 0 0 0 1.332-7.257 3 3 0 0 0-3.758-3.848 5.25 5.25 0 0 0-10.233 2.33A4.502 4.502 0 0 0 2.25 15Z\"/>","lock-closed":"<path d=\"M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z\"/>","user":"<path d=\"M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z\"/>","globe-alt":"<path d=\"M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418\"/>","currency-dollar":"<path d=\"M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z\"/>","trophy":"<path d=\"M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 0 0 2.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 0 1 2.916.52 6.003 6.003 0 0 1-5.395 4.972m0 0a6.726 6.726 0 0 1-2.749 1.35m0 0a6.772 6.772 0 0 1-3.044 0\"/>","ellipsis-horizontal":"<path d=\"M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z\"/>","home-modern":"<path d=\"M8.25 21v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21m0 0h4.5V3.545M12.75 21h7.5V10.75M2.25 21h1.5m18 0h-18M2.25 9l4.5-1.636M18.75 3l-1.5.545m0 6.205 3 1m1.5.5-1.5-.5M6.75 7.364V3h-3v18m3-13.636 10.5-3.819\"/>","film":"<path d=\"M3.375 4.5h17.25c.621 0 1.125.504 1.125 1.125v12.75c0 .621-.504 1.125-1.125 1.125H3.375a1.125 1.125 0 0 1-1.125-1.125V5.625c0-.621.504-1.125 1.125-1.125ZM6 4.5v15m12-15v15M2.25 8.25H6m-3.75 3.75H6m-3.75 3.75H6M18 8.25h3.75M18 12h3.75M18 15.75h3.75\"/>","device-phone-mobile":"<path d=\"M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3\"/>","receipt-percent":"<path d=\"m9 14.25 6-6m4.5-3.493V21.75l-3.75-1.5-3.75 1.5-3.75-1.5-3.75 1.5V4.757c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0c1.1.128 1.907 1.077 1.907 2.185ZM9.75 9h.008v.008H9.75V9Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm4.125 4.5h.008v.008h-.008V13.5Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z\"/>","shield-check":"<path d=\"M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z\"/>","moon":"<path d=\"M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z\"/>","sun":"<path d=\"M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z\"/>","arrow-uturn-left":"<path d=\"M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3\"/>","clock":"<path d=\"M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z\"/>"};

  // ---------------------------------------------------------------- constants
  var STATUS_H = 54;          // status bar height on a 393 x 852 iPhone
  var NAV_H = 44;             // inline navigation bar
  var SHEET_NAV_H = 56;       // navigation bar inside a sheet
  var SHEET_TOP = 64;         // top of a large-detent sheet
  var TAB_CLEAR = 'var(--tabbar-inset, 96px)'; // tab bar (56 - 10) + home indicator (34) + 16 breathing room, see tokens.css
  var EASE = 'cubic-bezier(.32,.72,0,1)';
  var NAV_MS = 480;
  // Reduce Motion: slides become short crossfades, gestures still follow the finger.
  // Live: follows the OS setting; ?reduce=1 forces it for testing. Screen kits read App.reduceMotion()
  // or style off `.phone.reduce-motion` (see TOKENS.md).
  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var forceReduce = /[?&]reduce=1\b/.test(location.search);
  var reduceMotion = forceReduce || !!(motionQuery && motionQuery.matches);
  // durations: under Reduce Motion nothing runs longer than 200 ms (crossfades, not cuts)
  function ms(d) { return reduceMotion ? Math.min(d, 200) : d; }
  // Release animation that starts at finger speed. rest = px left to travel, v = px/ms toward the
  // target (0 or less when the finger moved away). The cubic's start slope y1/.25 equals v*dur/rest,
  // so the first frame continues the finger's velocity instead of jumping.
  function releaseCurve(rest, v, lo, hi) {
    rest = Math.abs(rest);
    v = Math.max(0, v || 0);
    var dur = clamp(v > 0.05 ? 2.5 * rest / v : 260 + rest * 0.35, lo || 220, hi || 450);
    if (reduceMotion) dur = Math.min(dur, 250);
    var y1 = clamp(0.25 * v * dur / Math.max(rest, 1), 0, 1);
    return { dur: dur, ease: 'cubic-bezier(.25,' + y1.toFixed(3) + ',.25,1)' };
  }

  var screens = {};
  var dom = {};
  var tabs = [];
  var currentTab = 0;
  var presented = [];
  var started = false;
  var deviceTheme = 'dark';
  var scale = 1;
  var TAB_ROOTS = ['dashboard', 'expenses', 'recurring', 'settings'];
  var TAB_ICONS = ['home', 'list-bullet', 'arrow-path', 'cog-6-tooth'];
  var TAB_LABELS = ['Dashboard', 'Expenses', 'Recurring', 'Settings'];

  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function rubber(x, d) { return (1 - 1 / (x * 0.55 / d + 1)) * d; }
  function div(cls, html) { var e = document.createElement('div'); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function reflow(el) { return el.offsetWidth; }
  function wait(t) { return new Promise(function (r) { setTimeout(r, t); }); }
  function setT(el, transform, dur, ease) {
    el.style.transition = dur ? 'transform ' + dur + 'ms ' + (ease || EASE) : 'none';
    el.style.transform = transform;
  }
  function call(fn, self, args) {
    if (typeof fn !== 'function') return undefined;
    try { return fn.apply(self, args || []); } catch (e) { console.error(e); return undefined; }
  }
  function titleOf(page) {
    var t = page.titleOverride != null ? page.titleOverride : page.def.title;
    if (typeof t === 'function') t = call(t, page.def, [page.params, page.ctx]);
    return t == null ? '' : String(t);
  }
  function screenW() { return dom.screen ? dom.screen.clientWidth : 393; }
  function screenH() { return dom.screen ? dom.screen.clientHeight : 852; }

  // ---------------------------------------------------------------- UI helpers
  var UI = {};
  UI.releaseCurve = function (rest, v, lo, hi) { return releaseCurve(rest, v, lo, hi); };
  var warned = {};
  UI.icon = function (name, size) {
    size = size || 22;
    var body = HERO[name];
    if (!body) { if (!warned[name]) { warned[name] = 1; console.warn('UI.icon: unknown icon "' + name + '", using "tag"'); } body = HERO.tag; }
    // small glyphs get a heavier stroke so the drawn line stays ~1.35-1.5 px at every size (--ic-row 18 -> 1.8)
    var sw = size <= 20 ? 1.8 : 1.5;
    return '<svg class="hi" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  };
  UI.icons = function () { return Object.keys(HERO); };

  UI.el = function (html) {
    var t = document.createElement('template');
    t.innerHTML = String(html).trim();
    return t.content.firstElementChild;
  };

  function put(parent, content) {
    if (content == null || content === false) return;
    if (content instanceof Node) parent.appendChild(content);
    else parent.insertAdjacentHTML('beforeend', String(content));
  }

  // Row highlight like a UITableView cell: on at touch-down, fades out after release.
  function pressHighlight(el) {
    el.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      el.classList.add('pressed');
      var up = function () {
        window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
        setTimeout(function () { el.classList.remove('pressed'); }, 90);
      };
      window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
  }

  UI.row = function (r) {
    var row = document.createElement('div');
    row.className = 'row' + (r.onTap ? ' tappable' : '') + (r.icon ? ' has-icon' : '') + (r.subtitle != null ? ' two' : '');
    if (r.icon) {
      var ic = div('row-icon' + (r.iconBg ? ' colored' : ''), UI.icon(r.icon, 18));
      if (r.iconBg) ic.style.background = r.iconBg;
      row.appendChild(ic);
    }
    var title = div('row-title' + (r.destructive ? ' destructive' : ''));
    if (r.subtitle != null) {
      title.classList.add('two-line');
      var t1 = div('row-t1'); put(t1, r.title); var t2 = div('row-sub'); put(t2, r.subtitle);
      title.appendChild(t1); title.appendChild(t2);
    } else put(title, r.title);
    row.appendChild(title);
    if (r.detail != null) { var d = div('row-detail'); put(d, r.detail); row.appendChild(d); }
    if (r.toggle) {
      var sw = document.createElement('input');
      sw.type = 'checkbox'; sw.className = 'toggle'; sw.checked = !!r.toggle.checked;
      if (r.toggle.disabled) sw.disabled = true;
      sw.addEventListener('click', function (e) { e.stopPropagation(); });
      sw.addEventListener('change', function () { call(r.toggle.onChange, null, [sw.checked, sw]); });
      row.appendChild(sw);
    }
    if (r.accessory) put(row, r.accessory);
    if (r.chevron) row.appendChild(div('chevron', UI.icon('chevron-right', 13)));
    if (r.onTap) {
      row.setAttribute('role', 'button');
      row.tabIndex = 0;
      pressHighlight(row);
      row.addEventListener('click', function (e) { call(r.onTap, row, [e, row]); });
    }
    row._data = r;
    return row;
  };

  UI.list = function (sections) {
    var wrap = div('list-stack');
    (sections || []).forEach(function (s) {
      if (!s) return;
      var sec = div('list-section');
      if (s.header) { var h = div('section-header'); put(h, s.header); sec.appendChild(h); }
      var list = div('inset-list');
      var group = div('group');
      (s.rows || []).forEach(function (r) { if (r) group.appendChild(r instanceof Node ? r : UI.row(r)); });
      list.appendChild(group);
      if (s.footer) { var f = div('footer'); put(f, s.footer); list.appendChild(f); }
      sec.appendChild(list);
      wrap.appendChild(sec);
    });
    return wrap;
  };

  UI.segmented = function (options, value, onChange) {
    var opts = (options || []).map(function (o) { return typeof o === 'object' ? o : { label: String(o), value: o }; });
    var seg = div('seg js');
    var thumb = div('seg-thumb');
    seg.appendChild(thumb);
    thumb.style.width = 'calc((100% - 4px) / ' + Math.max(1, opts.length) + ')';
    var buttons = opts.map(function (o, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = o.label;
      b.addEventListener('click', function () {
        if (seg.value === o.value) return;
        seg.setValue(o.value);
        call(onChange, null, [o.value, i]);
      });
      seg.appendChild(b);
      return b;
    });
    seg.setValue = function (v) {
      seg.value = v;
      var idx = 0;
      opts.forEach(function (o, i) { if (o.value === v) idx = i; });
      buttons.forEach(function (b, i) { b.classList.toggle('on', i === idx); });
      thumb.style.transform = 'translateX(' + (idx * 100) + '%)';
    };
    seg.setValue(value);
    return seg;
  };

  UI.navButton = function (o) {
    o = o || {};
    var b = document.createElement('button');
    b.type = 'button';
    // o.round: 44 px round glass button (o.filled for the one primary action), see .btn-icon in tokens.css
    b.className = o.round ? 'btn-icon' + (o.filled ? ' filled' : '') : 'nav-btn' + (o.bold ? ' bold' : '') + (o.icon && !o.label ? ' icon-only' : '');
    b.innerHTML = (o.icon ? UI.icon(o.icon, o.size || (o.round ? 22 : 24)) : '') + (o.label ? '<span>' + o.label + '</span>' : '');
    if (o.label == null && o.title) b.setAttribute('aria-label', o.title);
    if (o.disabled) b.disabled = true;
    b.addEventListener('click', function (e) { call(o.onTap, b, [e]); });
    return b;
  };

  // ---------------------------------------------------------------- gestures
  var G = {
    owner: null,     // 'edge' | 'sheet' | 'scroll' | 'row' | other string claimed by a component
    suppressClick: false,
    claim: function (who) { if (G.owner && G.owner !== who) return false; G.owner = who; G.suppressClick = true; clearPressed(); return true; }
  };
  function clearPressed() {
    if (!dom.screen) return;
    var els = dom.screen.querySelectorAll('.pressed');
    for (var i = 0; i < els.length; i++) els[i].classList.remove('pressed');
  }
  function Tracker() { this.pts = []; }
  Tracker.prototype.add = function (x, y) {
    var t = performance.now();
    this.pts.push({ x: x, y: y, t: t });
    while (this.pts.length > 2 && t - this.pts[0].t > 100) this.pts.shift();
  };
  Tracker.prototype.v = function () {
    var p = this.pts;
    if (p.length < 2) return { x: 0, y: 0 };
    var a = p[0], b = p[p.length - 1], dt = Math.max(8, b.t - a.t);
    if (performance.now() - b.t > 80) return { x: 0, y: 0 };
    return { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt };
  };
  function local(e) {
    var r = dom.screen.getBoundingClientRect();
    return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
  }
  UI.gesture = G;
  UI.local = function (e) { return local(e); };

  var gs = null; // active gesture state

  function onDown(e) {
    if (e.button !== 0 || gs) return;
    if (dom.screen.querySelector('.alert-layer, .asheet-layer')) return;
    stopMomentum();
    G.owner = null; G.suppressClick = false;
    var p = local(e);
    var t = e.target;
    var pageEl = t.closest && t.closest('.page');
    var page = pageEl && pageEl._page;
    var presEl = t.closest && t.closest('.pres');
    var pres = presEl && presEl._pres;
    var top = presented[presented.length - 1];
    if (pres && pres !== top) return;
    if (!pres && top && top.style !== 'sheet') return;
    if (!pres && top && top.style === 'sheet') return; // clicks on the dimmed area handled by backdrop
    var formish = t.closest && t.closest('input, textarea, select, [contenteditable], [data-no-drag]');
    gs = {
      id: e.pointerId, type: e.pointerType, x0: p.x, y0: p.y, x: p.x, y: p.y,
      tr: new Tracker(), page: page, pres: pres
    };
    gs.tr.add(p.x, p.y);
    if (page && page.stack.pages.length > 1 && page === page.stack.top() && !page.stack.busy && p.x - pageLeft(page) < 30 && page.stack.host.kind !== 'popup') gs.edge = true;
    if (pres && pres.style === 'sheet' && pres.dismissible !== false) {
      var inHandle = t.closest('.sheet-grab, .nav');
      gs.sheetZone = !!inHandle;
      gs.sheetCandidate = true;
    }
    var sc = t.closest && t.closest('.scroller');
    if (sc && !formish && e.pointerType === 'mouse') gs.scroller = sc;
    else if (sc) gs.scrollerTouch = sc;
    window.addEventListener('pointermove', onMove, true);
    window.addEventListener('pointerup', onUp, true);
    window.addEventListener('pointercancel', onUp, true);
  }
  function pageLeft(page) {
    var c = page.stack.container.getBoundingClientRect(), s = dom.screen.getBoundingClientRect();
    return (c.left - s.left) / scale;
  }

  function onMove(e) {
    if (!gs || e.pointerId !== gs.id) return;
    var p = local(e);
    gs.x = p.x; gs.y = p.y; gs.tr.add(p.x, p.y);
    var dx = p.x - gs.x0, dy = p.y - gs.y0;
    if (!G.owner) {
      if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
      var horiz = Math.abs(dx) > Math.abs(dy);
      var sc = gs.scroller || gs.scrollerTouch;
      if (gs.edge && horiz && dx > 0) { G.claim('edge'); edgeStart(gs); }
      else if (gs.sheetCandidate && !horiz && (gs.sheetZone || (dy > 0 && (!sc || sc.scrollTop <= 0)) ||
               (dy < 0 && gs.pres.off > Math.min.apply(null, sheetOffsets(gs.pres).list) + 1 && (!sc || sc.scrollTop <= 0)))) { G.claim('sheet'); sheetStart(gs); }
      else if (gs.scroller && !horiz) { G.claim('scroll'); scrollStart(gs); }
      else if (!G.owner) { gs.idle = true; return; }
    }
    if (G.owner === 'edge') edgeMove(gs, dx);
    else if (G.owner === 'sheet') sheetMove(gs, dy);
    else if (G.owner === 'scroll') scrollMove(gs, dy);
    if (G.owner === 'edge' || G.owner === 'sheet' || G.owner === 'scroll') e.preventDefault();
  }

  function onUp(e) {
    if (!gs || e.pointerId !== gs.id) return;
    window.removeEventListener('pointermove', onMove, true);
    window.removeEventListener('pointerup', onUp, true);
    window.removeEventListener('pointercancel', onUp, true);
    var v = gs.tr.v();
    var g = gs; gs = null;
    if (G.owner === 'edge') edgeEnd(g, v);
    else if (G.owner === 'sheet') sheetEnd(g, v);
    else if (G.owner === 'scroll') scrollEnd(g, v);
    if (G.suppressClick) setTimeout(function () { G.suppressClick = false; }, 0);
    G.owner = null;
  }

  function onClickCapture(e) {
    if (G.suppressClick) { e.stopPropagation(); e.preventDefault(); G.suppressClick = false; }
  }

  // ---- interactive swipe back
  // Interactive swipe back. Pages follow the finger 1:1; the nav bar stays put (navFrame) and the
  // titles cross-fade from the same progress k. Under Reduce Motion the pages still follow the finger.
  function edgeStart(g) {
    var st = g.page.stack;
    g.top = st.top(); g.below = st.pages[st.pages.length - 2];
    g.below.el.classList.remove('covered');
    g.W = st.container.clientWidth;
    st.busy = true;
    g.top.el.classList.add('moving');
    g.below.el.style.opacity = '';
    navFrame(g.top, g.below, 1);
  }
  function edgeMove(g, dx) {
    var x = Math.max(0, dx);
    var k = x / g.W;
    setT(g.top.el, 'translateX(' + x + 'px)');
    setT(g.below.el, 'translateX(' + (-0.3 * g.W * (1 - k)) + 'px)');
    g.below.shade.style.transition = 'none';
    g.below.shade.style.opacity = String(1 - k);
    g.k = k;
    navFrame(g.top, g.below, 1 - k);
  }
  function edgeEnd(g, v) {
    var st = g.page.stack;
    var x = (g.k || 0) * g.W;
    var finish = (x > g.W * 0.5 && v.x > -0.2) || (v.x > 0.3 && x > 16);
    var rc = releaseCurve(finish ? g.W - x : x, finish ? v.x : -v.x, 220, 450);
    var dur = rc.dur, ease = rc.ease;
    g.below.shade.style.transition = 'opacity ' + dur + 'ms ' + ease;
    if (finish) {
      setT(g.top.el, 'translateX(' + g.W + 'px)', dur, ease);
      setT(g.below.el, 'translateX(0px)', dur, ease);
      g.below.shade.style.opacity = '0';
      navFrame(g.top, g.below, 0, dur, ease);
      emitNav({ t: 'pop', depth: stackDepth(st) });
      st.pages.pop();
      kbRelease(g.top.el);
      setTimeout(function () {
        g.top.el.remove();
        call(g.top.def.onHide, g.top.def, [g.top.el]);
        st.busy = false;
        g.below.el.style.transform = '';
        navReset(g.below);
        call(g.below.def.onShow, g.below.def, [g.below.el, g.below.params]);
      }, dur + 20);
    } else {
      setT(g.top.el, 'translateX(0px)', dur, ease);
      setT(g.below.el, 'translateX(' + (-0.3 * g.W) + 'px)', dur, ease);
      g.below.shade.style.opacity = '1';
      navFrame(g.top, g.below, 1, dur, ease);
      setTimeout(function () {
        g.top.el.classList.remove('moving');
        g.below.el.classList.add('covered');
        navReset(g.top); navReset(g.below);
        st.busy = false;
      }, dur + 20);
    }
  }

  // ---- two-finger trackpad swipe back (wheel deltaX) drives the same gesture
  var wg = null;
  function hScrollable(el) {
    for (; el && el !== dom.screen; el = el.parentElement) {
      if (el.scrollWidth > el.clientWidth + 1) {
        var ox = getComputedStyle(el).overflowX;
        if (ox === 'auto' || ox === 'scroll') return true;
      }
    }
    return false;
  }
  function onWheel(e) {
    if (wg) {
      e.preventDefault();
      wg.x += -e.deltaX;
      var now = performance.now();
      wg.v = (-e.deltaX) / Math.max(8, now - wg.t); wg.t = now;
      edgeMove(wg, wg.x);
      clearTimeout(wg.timer);
      wg.timer = setTimeout(function () { var g = wg; wg = null; G.owner = null; edgeEnd(g, { x: g.v, y: 0 }); }, 120);
      return;
    }
    if (gs || G.owner || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.deltaX >= 0) return;
    if (dom.screen.querySelector('.alert-layer, .asheet-layer')) return;
    var st = topStack();
    var pageEl = e.target.closest && e.target.closest('.page');
    if (!st || st.busy || st.pages.length < 2 || !pageEl || pageEl._page !== st.top() || st.host.kind === 'popup') return;
    if (hScrollable(e.target)) return;
    e.preventDefault();
    G.owner = 'edge';
    wg = { page: st.top(), x: -e.deltaX, v: 0, t: performance.now() };
    edgeStart(wg);
    edgeMove(wg, wg.x);
    wg.timer = setTimeout(function () { var g = wg; wg = null; G.owner = null; edgeEnd(g, { x: 0, y: 0 }); }, 120);
  }

  // ---- mouse drag scrolling with momentum and rubber band
  var momentum = null;
  function stopMomentum() { if (momentum) { cancelAnimationFrame(momentum.raf); momentum = null; } }
  function maxScroll(sc) { return Math.max(0, sc.scrollHeight - sc.clientHeight); }
  function setPull(sc, y) {
    var inner = sc.firstElementChild;
    if (!inner) return;
    sc._pull = y;
    inner.style.transition = 'none';
    inner.style.transform = y ? 'translateY(' + y + 'px)' : '';
    var page = sc._page;
    if (page && page.lt) {
      var s = y > 0 ? 1 + Math.min(y / 900, 0.12) : 1;
      page.lt.style.transform = s !== 1 ? 'scale(' + s + ')' : '';
    }
  }
  function releasePull(sc) {
    var inner = sc.firstElementChild;
    if (!inner || !sc._pull) return;
    inner.style.transition = 'transform ' + ms(500) + 'ms ' + EASE;
    inner.style.transform = '';
    var page = sc._page;
    if (page && page.lt) { page.lt.style.transition = 'transform ' + ms(500) + 'ms ' + EASE; page.lt.style.transform = ''; }
    sc._pull = 0;
    setTimeout(function () { if (page && page.lt) page.lt.style.transition = ''; }, 520);
  }
  function scrollStart(g) {
    g.sc = g.scroller;
    g.top0 = g.sc.scrollTop;
    g.sc.classList.add('dragging');
  }
  function scrollMove(g, dy) {
    var sc = g.sc, max = maxScroll(sc);
    var want = g.top0 - dy;
    // inside a sheet: pulling down past the top hands over to the sheet
    if (want < 0 && g.pres && g.pres.style === 'sheet' && g.pres.dismissible !== false && g.top0 <= 0) {
      sc.scrollTop = 0; setPull(sc, 0);
      G.owner = 'sheet'; g.y0 = g.y; sheetStart(g);
      return;
    }
    if (want < 0) { sc.scrollTop = 0; setPull(sc, rubber(-want, sc.clientHeight)); }
    else if (want > max) { sc.scrollTop = max; setPull(sc, -rubber(want - max, sc.clientHeight)); }
    else { sc.scrollTop = want; if (sc._pull) setPull(sc, 0); }
  }
  function scrollEnd(g, v) {
    var sc = g.sc;
    sc.classList.remove('dragging');
    if (sc._pull) { releasePull(sc); return; }
    var vel = -v.y; // px per ms, positive = content scrolls up
    if (Math.abs(vel) < 0.08) return;
    var pos = sc.scrollTop, last = performance.now();
    momentum = { raf: 0 };
    var step = function (now) {
      var dt = Math.min(32, now - last); last = now;
      pos += vel * dt;
      vel *= Math.pow(0.998, dt);
      var max = maxScroll(sc);
      if (pos < 0 || pos > max) {
        var edge = pos < 0 ? 0 : max;
        sc.scrollTop = edge;
        var bounce = clamp(vel * 24, -70, 70);
        var inner = sc.firstElementChild;
        inner.style.transition = 'transform 160ms cubic-bezier(.2,.8,.4,1)';
        inner.style.transform = 'translateY(' + (-bounce) + 'px)';
        setTimeout(function () { inner.style.transition = 'transform ' + ms(480) + 'ms ' + EASE; inner.style.transform = ''; }, 160);
        momentum = null;
        return;
      }
      sc.scrollTop = pos;
      if (Math.abs(vel) < 0.02) { momentum = null; return; }
      momentum.raf = requestAnimationFrame(step);
    };
    momentum.raf = requestAnimationFrame(step);
  }

  // ---------------------------------------------------------------- mirror (compare.html)
  // In an embedded phone every navigation step is posted to the parent page, which replays it in the
  // other phone, so light and dark always show the same screen.
  var mirroring = false;
  function stackDepth(st) { return st.host.pres ? presented.indexOf(st.host.pres) + 1 : 0; }
  function stackAt(depth) { return depth > 0 ? (presented[depth - 1] && presented[depth - 1].stack) : tabs[currentTab]; }
  function emitNav(ev) {
    if (mirroring || window.parent === window) return;
    try { window.parent.postMessage({ cenzioNav: ev }, '*'); } catch (e) { /* params that cannot be cloned: skip */ }
  }
  function applyNav(ev) {
    mirroring = true;
    try {
      if (ev.t === 'tab') App.tab(ev.i);
      else if (ev.t === 'push') { var s1 = stackAt(ev.depth); if (s1) s1.push(ev.id, ev.params); }
      else if (ev.t === 'pop') { var s2 = stackAt(ev.depth); if (s2) s2.pop(); }
      else if (ev.t === 'present') App.present(ev.id, ev.params, ev.opts);
      else if (ev.t === 'dismiss') { var p = presented[ev.depth - 1]; if (p) dismissPres(p); }
    } finally { mirroring = false; }
  }

  // ---------------------------------------------------------------- page stacks
  function Stack(container, host) {
    this.container = container;
    this.host = host; // {kind:'tab'|'sheet'|'cover'|'fade'|'popup', navTop, navH, bottom, pres?}
    this.pages = [];
    this.busy = false;
  }
  Stack.prototype.top = function () { return this.pages[this.pages.length - 1]; };

  Stack.prototype.make = function (id, params) {
    var def = screens[id];
    if (!def) { console.error('App: unknown screen "' + id + '"'); def = missingScreen(id); }
    var st = this, host = this.host;
    var page = { id: id, params: params || {}, def: def, stack: st, index: this.pages.length };
    var el = div('page');
    el.dataset.screen = id;
    el._page = page;
    page.el = el;
    var chrome = def.chrome !== false && host.kind !== 'popup';
    if (chrome) {
      var nav = div('nav' + (def.largeTitle ? ' has-large' : ''));
      nav.style.height = (host.navTop + host.navH) + 'px';
      nav.style.paddingTop = host.navTop + 'px';
      page.navBg = div('nav-bg');
      var bar = div('nav-bar');
      bar.style.height = host.navH + 'px';
      page.navLeft = div('nav-left');
      page.titleEl = div('nav-title');
      page.navRight = div('nav-right');
      bar.appendChild(page.navLeft); bar.appendChild(page.titleEl); bar.appendChild(page.navRight);
      nav.appendChild(page.navBg); nav.appendChild(bar);
      page.nav = nav;
      var sc = div('scroller');
      sc.style.paddingTop = (host.navTop + host.navH) + 'px';
      sc.style.paddingBottom = typeof host.bottom === 'number' ? host.bottom + 'px' : host.bottom;
      sc._page = page;
      var inner = div('scroll-inner');
      if (def.largeTitle) {
        var ltw = div('lt-wrap');
        page.lt = document.createElement('h1');
        page.lt.className = 'large-title';
        ltw.appendChild(page.lt);
        inner.appendChild(ltw);
        page.ltWrap = ltw;
      }
      page.body = div('page-body');
      inner.appendChild(page.body);
      sc.appendChild(inner);
      page.scroller = sc;
      el.appendChild(sc);
      if (host.navTop > 0) { page.scrim = div('status-scrim'); el.appendChild(page.scrim); }
      el.appendChild(nav);
      var raf = 0;
      sc.addEventListener('scroll', function () {
        if (raf) return;
        raf = requestAnimationFrame(function () { raf = 0; updateNav(page); });
      }, { passive: true });
    } else {
      page.body = div('page-body full');
      el.appendChild(page.body);
    }
    page.shade = div('page-shade');
    el.appendChild(page.shade);
    page.ctx = {
      el: el, params: page.params, page: page,
      rerender: function () { renderPage(page); },
      push: function (id2, p2) { return st.push(id2, p2); },
      pop: function () { return st.pop(); },
      present: function (id2, p2, o2) { return App.present(id2, p2, o2); },
      dismiss: function (result) { return host.pres ? dismissPres(host.pres, result) : App.dismiss(result); },
      setTitle: function (t) { page.titleOverride = t; renderTitle(page); }
    };
    renderPage(page, true);
    return page;
  };

  function renderTitle(page) {
    var t = titleOf(page);
    if (page.titleEl) page.titleEl.textContent = t;
    if (page.lt) page.lt.textContent = t;
    if (page.nav) requestAnimationFrame(function () { fitNav(page); });
  }

  // Keep the inline title and the back label apart: the title gets a max width (ellipsis) that leaves
  // room for the buttons, and the back label falls back from the previous title to "Back" to the chevron.
  function fitNav(page) {
    if (!page.nav || !page.el.isConnected) return;
    var bar = page.titleEl.parentNode;
    var W = bar.clientWidth - 16;
    if (W <= 0) return;
    var back = page.navLeft.querySelector('.nav-back');
    var span = back && back.querySelector('span');
    if (span) { span.textContent = back._label; span.style.display = ''; }
    // the side columns are 1fr wide, so measure what is in them, not the columns
    var contentW = function (el) {
      var w = 0, kids = el.children;
      for (var i = 0; i < kids.length; i++) w += kids[i].offsetWidth + (i ? 4 : 0);
      return w;
    };
    var leftOther = back ? 0 : contentW(page.navLeft);
    var rightW = contentW(page.navRight);
    page.titleEl.style.maxWidth = 'none';
    page.titleEl.style.minWidth = '0px';
    var natural = page.titleEl.scrollWidth;
    var side = Math.max(rightW, leftOther, back ? 30 : 0);
    var tMax = Math.max(64, W - 2 * side - 20);
    page.titleEl.style.maxWidth = tMax + 'px';
    // the auto grid column would otherwise squeeze the title below its natural width
    page.titleEl.style.minWidth = Math.ceil(Math.min(natural, tMax)) + 'px';
    if (!back) return;
    var title = page.titleEl.textContent ? Math.min(natural, tMax) : 0;
    var room = (W - title) / 2 - 6;
    if (back.scrollWidth > room && span) span.textContent = 'Back';
    if (back.scrollWidth > room && span) span.style.display = 'none';
  }

  function renderNav(page) {
    if (!page.nav) return;
    var def = page.def;
    page.navLeft.innerHTML = '';
    page.navRight.innerHTML = '';
    var left = def.navLeft ? call(def.navLeft, def, [page.params, page.ctx]) : null;
    if (left) put(page.navLeft, left);
    else if (page.index > 0) {
      var prev = page.stack.pages[page.index - 1];
      var pt = prev ? titleOf(prev) : '';
      if (!pt) pt = 'Back';
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'nav-back';
      b._label = pt;
      b.setAttribute('aria-label', 'Back');
      b.innerHTML = '<svg width="13" height="21" viewBox="0 0 13 21" aria-hidden="true"><path d="M11 1.5 2.5 10.5 11 19.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span>';
      b.lastChild.textContent = pt;
      b.addEventListener('click', function () { page.stack.pop(); });
      page.navLeft.appendChild(b);
    }
    var right = def.navRight ? call(def.navRight, def, [page.params, page.ctx]) : null;
    if (right) put(page.navRight, right);
  }

  function renderPage(page, first) {
    var def = page.def;
    renderTitle(page);
    renderNav(page);
    var y = page.scroller ? page.scroller.scrollTop : 0;
    var out;
    try { out = def.render ? def.render(page.params, page.ctx) : null; }
    catch (e) {
      console.error('Screen "' + page.id + '" render failed:', e);
      out = UI.el('<div class="empty-state"><div class="title">Render error</div><div class="text">' + String(e && e.message || e).replace(/</g, '&lt;') + '</div></div>');
    }
    page.body.innerHTML = '';
    put(page.body, out);
    if (page.scroller && !first) page.scroller.scrollTop = y;
    if (page.scroller) requestAnimationFrame(function () { page.ltH = 0; updateNav(page); });
  }

  // resting look of a page's bar for its scroll position: bar background and inline title opacity
  function navState(page) {
    var y = page.scroller ? page.scroller.scrollTop : 0;
    if (page.def.largeTitle && page.ltWrap) {
      var h = page.ltH || (page.ltH = page.ltWrap.offsetHeight || 52);
      // the bar and inline title arrive only once the large title is covered by the bar
      var p = clamp((y - h + 8) / 8, 0, 1);
      return { bg: p, title: p, y: y };
    }
    return { bg: clamp(y / 10, 0, 1), title: 1, y: y };
  }
  function updateNav(page) {
    if (!page.scroller) return;
    var n = navState(page);
    page.bgOp = n.bg; page.titleOp = n.title;
    if (page.navAnim) return; // a push/pop/swipe owns the bar right now
    if (page.def.largeTitle && page.ltWrap) {
      page.titleEl.style.opacity = String(n.title);
      page.nav.classList.toggle('collapsed', n.title >= 1);
      // iOS clips the large title at the bar's bottom edge: nothing of it shows above the bar
      page.ltWrap.style.clipPath = n.y > 2 ? 'inset(' + Math.max(0, n.y - 2) + 'px 0 0 0)' : '';
    }
    page.navBg.style.opacity = String(n.bg);
    // screens that hide their nav bar get a soft scroll edge under the status bar instead
    if (page.scrim) {
      var hidden = page.nav.offsetHeight === 0;
      page.scrim.style.opacity = hidden ? String(clamp(n.y / 24, 0, 1)) : '0';
    }
  }

  // ---- nav bar during push / pop / swipe back: the bar stays in place, titles cross-fade.
  // k = how far the top page is in (1 = fully shown). The moving pages carry their own nav, so each
  // nav part is counter-translated by its page's offset; only opacity and the title slide remain.
  function navParts(page) {
    var back = page.navLeft.querySelector('.nav-back');
    return { back: back, chev: back && back.firstChild, span: back && back.lastChild };
  }
  function fadeIn(k) { return clamp((k - 0.4) / 0.6, 0, 1); }   // last 60%
  function fadeOut(k) { return clamp(1 - 2 * k, 0, 1); }         // first 50%
  function navSet(el, transform, opacity, dur, ease, kind) {
    if (!el) return;
    if (dur) {
      var cur = parseFloat(el.style.opacity === '' ? 1 : el.style.opacity);
      var o = opacity == null ? '' : (kind === 'full' ? ', opacity ' + dur + 'ms ' + ease
        : opacity < cur ? ', opacity ' + Math.round(dur * 0.5) + 'ms linear'
        : ', opacity ' + Math.round(dur * 0.6) + 'ms linear ' + Math.round(dur * 0.4) + 'ms');
      el.style.transition = 'transform ' + dur + 'ms ' + ease + o;
    } else el.style.transition = 'none';
    if (transform != null) el.style.transform = transform;
    if (opacity != null) el.style.opacity = String(opacity);
  }
  function navFrame(top, below, k, dur, ease) {
    if (reduceMotion && dur) return; // crossfade of whole pages handles it
    var W = top.stack.container.clientWidth;
    ease = ease || EASE;
    var tn = top.nav ? top : null, bn = below && below.nav ? below : null;
    var tb = tn ? (tn.bgOp != null ? tn.bgOp : navState(tn).bg) : 0;
    var bb = bn ? (bn.bgOp != null ? bn.bgOp : navState(bn).bg) : 0;
    var bg = bb + (tb - bb) * k;
    var tp = tn && navParts(tn), bp = bn && navParts(bn);
    var shareChev = tp && tp.back && bp && bp.back;
    if (tn) {
      tn.navAnim = true; tn.el.classList.add('nav-anim');
      var off = (1 - k) * W;
      var tOp = tn.titleOp != null ? tn.titleOp : navState(tn).title;
      navSet(tn.titleEl, 'translateX(' + (-0.6 * off) + 'px)', tOp * k, dur, ease, 'full');
      navSet(tn.navLeft, 'translateX(' + (-off) + 'px)', tp.back ? null : fadeIn(k), dur, ease);
      if (tp.back) {
        navSet(tp.chev, null, shareChev ? 1 : fadeIn(k), dur, ease);
        navSet(tp.span, null, fadeIn(k), dur, ease);
      }
      navSet(tn.navRight, 'translateX(' + (-off) + 'px)', fadeIn(k), dur, ease);
      navSet(tn.navBg, null, bg, dur, ease, 'full');
    }
    if (bn) {
      bn.navAnim = true; bn.el.classList.add('nav-anim');
      var boff = 0.3 * W * k;
      var bOp = bn.titleOp != null ? bn.titleOp : navState(bn).title;
      navSet(bn.titleEl, 'translateX(0px)', bOp * fadeOut(k), dur, ease);
      navSet(bn.navLeft, 'translateX(' + boff + 'px)', bp.back ? null : fadeOut(k), dur, ease);
      if (bp.back) {
        navSet(bp.chev, null, shareChev ? 0 : fadeOut(k), dur, ease);
        navSet(bp.span, null, fadeOut(k), dur, ease);
      }
      navSet(bn.navRight, 'translateX(' + boff + 'px)', fadeOut(k), dur, ease);
      navSet(bn.navBg, 'translateX(' + boff + 'px)', bg, dur, ease, 'full');
    }
  }
  function navReset(page) {
    if (!page || !page.nav) return;
    page.navAnim = false;
    page.el.classList.remove('nav-anim');
    var pp = navParts(page);
    [page.titleEl, page.navLeft, page.navRight, page.navBg, pp.chev, pp.span].forEach(function (el) {
      if (!el) return;
      el.style.transition = ''; el.style.transform = ''; el.style.opacity = '';
    });
    updateNav(page);
  }

  Stack.prototype.root = function (id, params) {
    var page = this.make(id, params);
    this.pages.push(page);
    this.container.appendChild(page.el);
    return page;
  };

  Stack.prototype.push = function (id, params) {
    if (this.busy) return null;
    var st = this, prev = this.top();
    if (prev) emitNav({ t: 'push', depth: stackDepth(this), id: id, params: params || {} });
    var page = this.make(id, params);
    this.pages.push(page);
    this.container.appendChild(page.el);
    if (!prev) return page;
    var W = this.container.clientWidth;
    this.busy = true;
    var d;
    if (reduceMotion) {
      // Reduce Motion: the new page cross-fades in, nothing slides
      d = 200;
      page.el.style.opacity = '0';
      reflow(page.el);
      page.el.style.transition = 'opacity ' + d + 'ms ease-in-out';
      page.el.style.opacity = '1';
    } else {
      page.el.classList.add('moving');
      setT(page.el, 'translateX(' + W + 'px)');
      setT(prev.el, 'translateX(0px)');
      prev.shade.style.transition = 'none';
      prev.shade.style.opacity = '0';
      navFrame(page, prev, 0);
      reflow(page.el);
      d = NAV_MS;
      setT(page.el, 'translateX(0px)', d);
      setT(prev.el, 'translateX(' + (-0.3 * W) + 'px)', d);
      prev.shade.style.transition = 'opacity ' + d + 'ms ' + EASE;
      prev.shade.style.opacity = '1';
      navFrame(page, prev, 1, d, EASE);
    }
    setTimeout(function () {
      page.el.classList.remove('moving');
      page.el.style.transition = ''; page.el.style.opacity = '';
      prev.el.classList.add('covered');
      navReset(page); navReset(prev);
      st.busy = false;
      call(prev.def.onHide, prev.def, [prev.el]);
      call(page.def.onShow, page.def, [page.el, page.params]);
    }, d + 20);
    return page;
  };

  Stack.prototype.pop = function () {
    if (this.busy || this.pages.length < 2) return false;
    var st = this;
    emitNav({ t: 'pop', depth: stackDepth(this) });
    var top = this.pages.pop(), prev = this.top();
    kbRelease(top.el);
    var W = this.container.clientWidth;
    this.busy = true;
    prev.el.classList.remove('covered');
    var d;
    if (reduceMotion) {
      d = 200;
      top.el.style.transition = 'opacity ' + d + 'ms ease-in-out';
      top.el.style.opacity = '0';
    } else {
      top.el.classList.add('moving');
      setT(prev.el, 'translateX(' + (-0.3 * W) + 'px)');
      prev.shade.style.transition = 'none';
      prev.shade.style.opacity = '1';
      navFrame(top, prev, 1);
      reflow(prev.el);
      d = NAV_MS - 40;
      setT(top.el, 'translateX(' + W + 'px)', d);
      setT(prev.el, 'translateX(0px)', d);
      prev.shade.style.transition = 'opacity ' + d + 'ms ' + EASE;
      prev.shade.style.opacity = '0';
      navFrame(top, prev, 0, d, EASE);
    }
    setTimeout(function () {
      top.el.remove();
      prev.el.style.transform = '';
      navReset(prev);
      st.busy = false;
      call(top.def.onHide, top.def, [top.el]);
      call(prev.def.onShow, prev.def, [prev.el, prev.params]);
    }, d + 20);
    return true;
  };

  Stack.prototype.popToRoot = function () {
    if (this.busy || this.pages.length < 2) return false;
    while (this.pages.length > 2) {
      var mid = this.pages.splice(this.pages.length - 2, 1)[0];
      mid.el.remove();
    }
    this.pages[1].index = 1;
    return this.pop();
  };

  Stack.prototype.destroy = function () {
    this.pages.forEach(function (p) { call(p.def.onHide, p.def, [p.el]); });
    this.pages = [];
  };

  function missingScreen(id) {
    return {
      title: id, largeTitle: false,
      render: function () { return UI.el('<div class="empty-state"><div class="title">Missing screen</div><div class="text">No screen registered as "' + id + '".</div></div>'); }
    };
  }

  // ---------------------------------------------------------------- presentations
  function topStack() {
    for (var i = presented.length - 1; i >= 0; i--) if (presented[i].stack && presented[i].style !== 'popup') return presented[i].stack;
    return tabs[currentTab];
  }

  function sheetOffsets(p) {
    var H = screenH();
    var large = 0;
    var medium = Math.round(H * 0.5) - SHEET_TOP;
    var hidden = H - SHEET_TOP + 24;
    // detents: 'large', 'medium' (half the screen) or 'fraction:0.65' (that share of the screen height)
    var list = p.detents.map(function (d) {
      if (d === 'medium') return medium;
      var m = /^fraction:\s*([\d.]+)$/.exec(String(d));
      if (m) return clamp(Math.round(H - SHEET_TOP - H * parseFloat(m[1])), large, H - SHEET_TOP - 120);
      return large;
    });
    var partial = list.filter(function (x) { return x > large; });
    return { list: list, large: large, medium: medium, hidden: hidden, lowest: Math.max.apply(null, list),
             partial: partial.length ? Math.min.apply(null, partial) : null };
  }
  // How "large" the sheet is: 1 at the large detent, 0 at the nearest partial detent or below.
  // Drives the page behind (scale, radius, dim).
  function sheetFactor(p, off) {
    var o = sheetOffsets(p);
    if (o.partial != null) return clamp((o.partial - off) / (o.partial - o.large), 0, 1);
    return clamp(1 - off / (o.hidden - 40), 0, 1);
  }
  function belowOf(p) {
    var i = presented.indexOf(p);
    for (var j = i - 1; j >= 0; j--) if (presented[j].style === 'sheet' || presented[j].style === 'cover') return presented[j];
    return null;
  }
  function applySheet(p, off, dur, ease) {
    p.off = off;
    var f = sheetFactor(p, off);
    var tr = dur ? (dur + 'ms ' + (ease || EASE)) : null;
    setT(p.el, 'translateY(' + off + 'px)', dur, ease);
    var below = belowOf(p);
    var target = below ? below.el : dom.appRoot;
    var isSheetBelow = below && below.style === 'sheet';
    var baseY = isSheetBelow ? below.off : 0;
    var sc = 1 - 0.07 * f;
    // the card behind tucks under the status bar: its top sits 12 px above the sheet top (64)
    var ty = isSheetBelow ? baseY - 12 * f : 52 * f;
    target.style.transition = tr ? 'transform ' + tr + ', border-radius ' + tr : 'none';
    target.style.transform = f > 0.001 || isSheetBelow ? 'translateY(' + ty + 'px) scale(' + sc + ')' : '';
    if (!isSheetBelow) target.style.borderRadius = f > 0.001 ? 'var(--sheet-radius, 34px)' : '';
    var dim = below ? below.dimEl : dom.rootDim;
    if (dim) {
      dim.style.transition = tr ? 'opacity ' + tr : 'none';
      dim.style.opacity = String(f);
    }
    // the sheet's own backdrop tint follows how far the sheet is up, and hands over to the dim of the
    // card behind as the sheet reaches large, so the two never stack
    if (p.backdrop) {
      var o = sheetOffsets(p);
      var present = clamp((o.hidden - off) / Math.max(1, o.hidden - o.lowest), 0, 1);
      p.backdrop.style.transition = tr ? 'opacity ' + tr : 'none';
      p.backdrop.style.opacity = String(present * (1 - f));
    }
    p.factor = f;
    updateStatusBar();
  }

  function sheetStart(g) {
    var p = g.pres;
    // grab the sheet where it is on screen right now, even mid-animation
    var live = p.off;
    try { live = new DOMMatrixReadOnly(getComputedStyle(p.el).transform).m42; } catch (e) { /* keep target */ }
    kbRelease(p.el);
    applySheet(p, live);
    g.sheetOff0 = live;
    g.y0 = g.y;
    p.el.classList.add('dragging');
  }
  function sheetMove(g, dyIgnored) {
    var p = g.pres;
    var dy = g.y - g.y0;
    var raw = g.sheetOff0 + dy;
    var o = sheetOffsets(p);
    var top = Math.min.apply(null, o.list);
    var off = raw < top ? top - rubber(top - raw, 300) : raw;
    applySheet(p, off);
  }
  function sheetEnd(g, v) {
    var p = g.pres;
    p.el.classList.remove('dragging');
    var o = sheetOffsets(p);
    var projected = p.off + v.y * 300;
    var lowest = o.lowest;
    var dismiss = (v.y > 0.5 && p.off > Math.min.apply(null, o.list) + 20) || projected > lowest + (o.hidden - lowest) * 0.5;
    if (dismiss) { dismissPres(p, undefined, v.y); return; }
    var best = o.list[0], bd = Infinity;
    o.list.forEach(function (d) { var dd = Math.abs(projected - d); if (dd < bd) { bd = dd; best = d; } });
    var rest = best - p.off;
    var rc = releaseCurve(rest, rest > 0 ? v.y : -v.y, 250, 500);
    applySheet(p, best, rc.dur, rc.ease);
  }

  function buildPres(style, opts) {
    var p = { style: style, opts: opts, dismissible: opts.dismissible !== false };
    var layer = div('pres pres-' + style);
    layer._pres = p;
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-modal', 'true');
    p.el = layer;
    if (style === 'sheet' || style === 'popup') {
      p.backdrop = div('pres-backdrop pres-backdrop-' + style);
      p.backdrop.addEventListener('click', function () {
        if (presented[presented.length - 1] === p && p.dismissible) dismissPres(p);
      });
      dom.overlay.appendChild(p.backdrop);
    }
    if (style === 'sheet') {
      layer.style.top = SHEET_TOP + 'px';
      layer.style.height = (screenH() - SHEET_TOP) + 'px';
      layer.appendChild(div('sheet-grab', '<i></i>'));
    }
    if (style === 'sheet' || style === 'cover') { p.dimEl = div('pres-dim'); }
    var container = div(style === 'popup' ? 'popup-card' : 'stack');
    layer.appendChild(container);
    if (p.dimEl) layer.appendChild(p.dimEl);
    p.container = container;
    dom.overlay.appendChild(layer);
    var host = {
      kind: style, pres: p,
      navTop: style === 'sheet' ? 0 : STATUS_H,
      navH: style === 'sheet' ? SHEET_NAV_H : NAV_H,
      bottom: 40
    };
    p.stack = new Stack(container, host);
    return p;
  }

  function presentIn(p) {
    var d;
    if (p.style === 'sheet') {
      var o = sheetOffsets(p);
      if (reduceMotion) {
        // Reduce Motion: fade in with a 24 px rise instead of sliding up the whole screen
        d = 250;
        applySheet(p, o.list[0] + 24);
        p.el.style.opacity = '0';
        reflow(p.el);
        p.el.style.transition = 'opacity ' + d + 'ms ease-out';
        p.el.style.opacity = '1';
        applySheet(p, o.list[0], d, 'ease-out');
      } else {
        applySheet(p, o.hidden);
        reflow(p.el);
        d = 500;
        applySheet(p, o.list[0], d);
      }
    } else if (p.style === 'cover') {
      if (reduceMotion) {
        d = 250;
        setT(p.el, 'translateY(24px)'); p.el.style.opacity = '0';
        reflow(p.el);
        setT(p.el, 'translateY(0px)', d, 'ease-out');
        p.el.style.transition += ', opacity ' + d + 'ms ease-out';
        p.el.style.opacity = '1';
      } else {
        setT(p.el, 'translateY(' + screenH() + 'px)');
        reflow(p.el);
        d = 520;
        setT(p.el, 'translateY(0px)', d);
      }
    } else if (p.style === 'popup') {
      p.backdrop.style.opacity = '0';
      p.el.style.opacity = '0';
      p.container.style.transform = reduceMotion ? 'none' : 'scale(.86)';
      reflow(p.el);
      d = ms(380);
      p.backdrop.style.transition = 'opacity ' + ms(260) + 'ms ease';
      p.backdrop.style.opacity = '1';
      p.el.style.transition = 'opacity ' + ms(220) + 'ms ease';
      p.el.style.opacity = '1';
      if (!reduceMotion) {
        p.container.style.transition = 'transform ' + d + 'ms cubic-bezier(.34,1.32,.5,1)';
        p.container.style.transform = 'scale(1)';
      }
    } else { // fade
      p.el.style.opacity = '0';
      reflow(p.el);
      d = ms(350);
      p.el.style.transition = 'opacity ' + d + 'ms ease-in-out';
      p.el.style.opacity = '1';
    }
    updateStatusBar();
    var page = p.stack.top();
    setTimeout(function () { if (page) call(page.def.onShow, page.def, [page.el, page.params]); }, d + 20);
  }

  function dismissPres(p, result, velocity) {
    if (!p || p.closing) return Promise.resolve();
    p.closing = true;
    kbRelease(p.el);
    var i = presented.indexOf(p);
    emitNav({ t: 'dismiss', depth: i + 1 });
    // dismissing a presentation also removes anything presented above it
    presented.slice(i + 1).reverse().forEach(function (q) { finishPres(q); });
    var d;
    if (p.style === 'sheet') {
      var o = sheetOffsets(p);
      if (reduceMotion && !velocity) {
        d = 200;
        p.el.style.transition = 'opacity ' + d + 'ms ease-in';
        p.el.style.opacity = '0';
        applySheet(p, Math.min(o.hidden, p.off + 24), d, 'ease-in');
        p.backdrop.style.opacity = '0';
        if (p.factor) { var bl = belowOf(p); var tg = bl ? bl.el : dom.appRoot; tg.style.transform = ''; tg.style.borderRadius = ''; }
      } else if (velocity) {
        var rc = releaseCurve(o.hidden - p.off, velocity, 250, 500);
        d = rc.dur;
        applySheet(p, o.hidden, d, rc.ease);
      } else {
        d = 420;
        applySheet(p, o.hidden, d, EASE);
      }
    } else if (p.style === 'cover') {
      if (reduceMotion) {
        d = 200;
        setT(p.el, 'translateY(24px)', d, 'ease-in');
        p.el.style.transition += ', opacity ' + d + 'ms ease-in';
        p.el.style.opacity = '0';
      } else {
        d = 440;
        setT(p.el, 'translateY(' + screenH() + 'px)', d);
      }
    } else if (p.style === 'popup') {
      d = ms(200);
      p.backdrop.style.transition = 'opacity ' + d + 'ms ease';
      p.backdrop.style.opacity = '0';
      p.el.style.transition = 'opacity ' + d + 'ms ease';
      p.el.style.opacity = '0';
      if (!reduceMotion) {
        p.container.style.transition = 'transform ' + d + 'ms ease';
        p.container.style.transform = 'scale(.94)';
      }
    } else {
      d = ms(350);
      p.el.style.transition = 'opacity ' + d + 'ms ease-in-out';
      p.el.style.opacity = '0';
    }
    return wait(d + 20).then(function () {
      finishPres(p);
      call(p.opts.onDismiss, null, [result]);
      p.resolve(result);
      return result;
    });
  }

  function finishPres(p) {
    var i = presented.indexOf(p);
    if (i >= 0) presented.splice(i, 1);
    p.stack.destroy();
    p.el.remove();
    if (p.backdrop) p.backdrop.remove();
    if (p.style === 'sheet') {
      var below = null;
      for (var j = presented.length - 1; j >= 0; j--) if (presented[j].style === 'sheet' || presented[j].style === 'cover') { below = presented[j]; break; }
      // restore whatever sat behind: the page, or the sheet underneath at its own detent
      if (!presented.some(function (q) { return q.style === 'sheet' && !q.closing; })) {
        dom.appRoot.style.transform = ''; dom.appRoot.style.borderRadius = ''; dom.rootDim.style.opacity = '0';
      }
      if (below && below.style === 'sheet') applySheet(below, below.off);
      if (below && below.dimEl) below.dimEl.style.opacity = '0';
      if (below && below.style === 'cover') below.el.style.transform = 'translateY(0px)';
    }
    var top = topStack().top();
    if (top) call(top.def.onShow, top.def, [top.el, top.params]);
    updateStatusBar();
  }

  // ---------------------------------------------------------------- alerts, action sheets, toasts
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // iOS shows one alert at a time: a second App.alert waits until the first is closed
  var alertQueue = [], alertOpen = false, dialogSeq = 0;
  function alert(o) {
    return new Promise(function (resolve) {
      alertQueue.push({ o: o || {}, resolve: resolve });
      if (!alertOpen) nextAlert();
    });
  }
  function nextAlert() {
    var item = alertQueue.shift();
    if (!item) { alertOpen = false; return; }
    alertOpen = true;
    showAlert(item.o, item.resolve);
  }
  function showAlert(o, resolve) {
    var actions = (o.actions && o.actions.length) ? o.actions : [{ label: 'OK', style: 'default' }];
    var restore = document.activeElement;
    (function () {
      var layer = div('alert-layer');
      var box = div('alert-box');
      var tid = 'dlg-t' + (++dialogSeq);
      box.setAttribute('role', 'alertdialog');
      box.setAttribute('aria-modal', 'true');
      if (o.title) box.setAttribute('aria-labelledby', tid);
      box.innerHTML = '<div class="alert-text">' + (o.title ? '<div class="alert-title" id="' + tid + '">' + esc(o.title) + '</div>' : '') +
        (o.message ? '<div class="alert-msg">' + esc(o.message) + '</div>' : '') + '</div>';
      if (o.input) {
        var inp = document.createElement('input');
        inp.className = 'alert-input';
        inp.placeholder = o.input.placeholder || '';
        inp.value = o.input.value || '';
        box.querySelector('.alert-text').appendChild(inp);
      }
      var row = div('alert-actions' + (actions.length === 2 ? ' two' : ''));
      actions.forEach(function (a) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'alert-btn ' + (a.style || 'default');
        b.textContent = a.label;
        b.addEventListener('click', function () {
          layer.classList.remove('in');
          layer.classList.add('out');
          var val = inp ? inp.value : undefined;
          setTimeout(function () {
            layer.remove(); updateStatusBar();
            if (restore && restore.focus && restore.isConnected) restore.focus({ preventScroll: true });
            nextAlert();
          }, ms(220));
          call(a.onTap, null, [val]);
          resolve(a);
        });
        row.appendChild(b);
      });
      box.appendChild(row);
      layer.appendChild(box);
      dom.screen.appendChild(layer);
      reflow(layer);
      layer.classList.add('in');
      var first = row.querySelector('.alert-btn.cancel') || row.querySelector('.alert-btn');
      setTimeout(function () { if (inp) inp.focus(); else if (first) first.focus({ preventScroll: true }); }, 50);
    })();
  }

  function actionSheet(o) {
    o = o || {};
    return new Promise(function (resolve) {
      var layer = div('asheet-layer');
      var back = div('asheet-backdrop');
      var sheet = div('asheet');
      var restore = document.activeElement;
      sheet.setAttribute('role', 'alertdialog');
      sheet.setAttribute('aria-modal', 'true');
      if (o.title) sheet.setAttribute('aria-label', o.title);
      var group = div('asheet-group');
      if (o.title || o.message) group.appendChild(div('asheet-head', (o.title ? '<div class="asheet-title">' + esc(o.title) + '</div>' : '') + (o.message ? '<div class="asheet-msg">' + esc(o.message) + '</div>' : '')));
      var cancel = null;
      var close = function (a) {
        layer.classList.remove('in');
        setTimeout(function () { layer.remove(); if (restore && restore.focus && restore.isConnected) restore.focus({ preventScroll: true }); }, ms(280));
        if (a) call(a.onTap, null, []);
        resolve(a || null);
      };
      (o.actions || []).forEach(function (a) {
        if (a.style === 'cancel') { cancel = a; return; }
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'asheet-btn ' + (a.style || 'default');
        b.textContent = a.label;
        b.addEventListener('click', function () { close(a); });
        group.appendChild(b);
      });
      sheet.appendChild(group);
      var cg = div('asheet-group cancel');
      var cb = document.createElement('button');
      cb.type = 'button';
      cb.className = 'asheet-btn cancel';
      cb.textContent = cancel ? cancel.label : 'Cancel';
      cb.addEventListener('click', function () { close(cancel || { label: 'Cancel', style: 'cancel' }); });
      cg.appendChild(cb);
      sheet.appendChild(cg);
      back.addEventListener('click', function () { close(cancel || null); });
      layer.appendChild(back);
      layer.appendChild(sheet);
      dom.screen.appendChild(layer);
      reflow(layer);
      layer.classList.add('in');
      setTimeout(function () { cb.focus({ preventScroll: true }); }, 50);
    });
  }

  // one toast at a time: a new one replaces the current (old fades out fast, new drops in)
  function toast(text) {
    var old = dom.screen.querySelectorAll('.toast');
    for (var i = 0; i < old.length; i++) (function (o) {
      clearTimeout(o._timer);
      o.classList.add('leaving'); o.classList.remove('in');
      setTimeout(function () { o.remove(); }, 160);
    })(old[i]);
    var t = div('toast', esc(text));
    t.setAttribute('role', 'status');
    t.setAttribute('aria-live', 'polite');
    dom.screen.appendChild(t);
    reflow(t);
    t.classList.add('in');
    t._timer = setTimeout(function () { t.classList.remove('in'); setTimeout(function () { t.remove(); }, ms(400)); }, 2000 + Math.min(2000, String(text).length * 30));
  }

  // ---------------------------------------------------------------- swipe to delete
  var openSwipe = null;
  // a touch anywhere outside the open row closes it; a tap on another row only closes (it does not open that row)
  var swallowTap = false;
  document.addEventListener('pointerdown', function (e) {
    if (!openSwipe || openSwipe.el.contains(e.target)) return;
    var other = e.target.closest && e.target.closest('.swipe-wrap');
    if (other && other.closest('.scroller') === openSwipe.el.closest('.scroller')) swallowTap = true;
    openSwipe.close();
  }, true);
  document.addEventListener('click', function (e) {
    if (!swallowTap) return;
    swallowTap = false;
    e.stopPropagation(); e.preventDefault();
  }, true);
  document.addEventListener('pointermove', function (e) { if (swallowTap && e.buttons) swallowTap = false; }, true);
  // A left swipe makes room in the row instead of pushing it away: the title stays readable, the amount
  // moves over, and round buttons grow in at the end. Pulling on stretches the last one into a capsule.
  // opts: { actions: [{ label, icon, kind: 'delete' | 'quiet', onTap }], full: 'remove' | 'ask', enabled }
  //   remove: a tap or a full pull takes the row away, then runs onTap.  ask: runs onTap, the row waits open.
  UI.closeSwipe = function () { if (openSwipe) openSwipe.close(); };
  UI.swipeRow = function (rowEl, opts) {
    var wrap = div('swipe-wrap');
    if (rowEl.parentNode) rowEl.parentNode.replaceChild(wrap, rowEl);
    var actions = div('swipe-actions');
    var BTN = 44, GAP = 8, EDGE = 12;
    var btns = opts.actions.map(function (a) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'swipe-btn ' + a.kind;
      b.setAttribute('aria-label', a.label);
      b.innerHTML = a.icon + '<span>' + a.label + '</span>';
      actions.appendChild(b);
      return b;
    });
    wrap.appendChild(rowEl);
    wrap.appendChild(actions);
    rowEl.classList.add('swipe-content');
    var last = btns[btns.length - 1];
    var lastAction = opts.actions[btns.length - 1];
    var FULL = 0.55; // past this share of the row, letting go runs the last action
    var openW = EDGE + btns.length * BTN + (btns.length - 1) * GAP;
    var off = 0;
    var st = null;

    function layout(x, dur, ease) {
      off = x;
      var t = dur ? dur + 'ms ' + (ease || EASE) : '0ms';
      var shown = Math.max(0, -x), more = Math.max(0, shown - openW);
      rowEl.style.transition = 'padding-right ' + t + ', transform ' + t + ', background .2s';
      rowEl.style.paddingRight = shown ? 'calc(var(--row-pad-x) + ' + Math.min(shown, openW) + 'px)' : '';
      rowEl.style.transform = more ? 'translateX(' + (-more) + 'px)' : x > 0 ? 'translateX(' + x + 'px)' : '';
      btns.forEach(function (b, i) {
        // the one at the edge comes first, the next follows it
        var from = (btns.length - 1 - i) * (BTN + GAP);
        var p = Math.max(0, Math.min(1, (shown - from - 6) / (BTN + EDGE - 6)));
        b.style.transition = 'transform ' + t + ', opacity ' + t + ', width ' + t;
        b.style.transform = 'scale(' + (0.3 + 0.7 * p) + ')';
        b.style.opacity = Math.min(1, p * 1.6);
      });
      last.style.width = (BTN + (opts.full ? more : 0)) + 'px';
      wrap.classList.toggle('wide', !!opts.full && more > 56);
      wrap.classList.toggle('full', !!opts.full && shown > wrap.clientWidth * FULL);
      wrap.classList.toggle('open', shown > 0);
    }
    layout(0);
    function close(dur, ease) { layout(0, dur == null ? ms(380) : dur, ease); if (openSwipe === api) openSwipe = null; }
    function open(dur, ease) {
      layout(-openW, dur == null ? ms(380) : dur, ease);
      if (openSwipe && openSwipe !== api) openSwipe.close();
      openSwipe = api;
      // iOS closes an open row as soon as its list scrolls
      var sc = wrap.closest('.scroller');
      if (sc && !sc._swipeClose) {
        sc._swipeClose = true;
        sc.addEventListener('scroll', function () { if (openSwipe && sc.contains(openSwipe.el)) openSwipe.close(); }, { passive: true });
      }
    }
    // the capsule takes the whole row, then the rows below close the gap
    function remove() {
      layout(-(wrap.clientWidth - EDGE), ms(240));
      setTimeout(function () {
        wrap.style.height = wrap.offsetHeight + 'px';
        reflow(wrap);
        wrap.style.transition = 'height ' + ms(300) + 'ms ' + EASE + ', opacity ' + ms(200) + 'ms';
        wrap.style.height = '0px';
        wrap.style.opacity = '0';
        setTimeout(function () { if (openSwipe === api) openSwipe = null; call(lastAction.onTap); }, ms(300));
      }, ms(220));
    }
    function run(i) {
      if (i === btns.length - 1 && opts.full === 'remove') { remove(); return; }
      if (opts.full === 'ask' && i === btns.length - 1) open(); else close();
      call(opts.actions[i].onTap);
    }
    var api = { close: close, open: open, el: wrap };
    wrap._swipe = api;

    btns.forEach(function (b, i) { b.addEventListener('click', function (e) { e.stopPropagation(); run(i); }); });
    // a tap on an open row closes it instead of opening the row
    rowEl.addEventListener('click', function (e) { if (off !== 0) { e.stopImmediatePropagation(); e.preventDefault(); close(); } }, true);

    wrap.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      if (opts.enabled && !opts.enabled()) return;
      if (openSwipe && openSwipe !== api) openSwipe.close();
      var p = local(e);
      // grab the row where it is right now, even while it is still sliding
      var cs = getComputedStyle(rowEl), live = off;
      try { live = new DOMMatrixReadOnly(cs.transform).m41 - (parseFloat(cs.paddingRight) - parseFloat(cs.paddingLeft)); } catch (er) { /* keep target */ }
      if (Math.abs(live - off) > 0.5) layout(live);
      st = { id: e.pointerId, x0: p.x, y0: p.y, off0: live, tr: new Tracker(), on: false };
      st.tr.add(p.x, p.y);
    });
    window.addEventListener('pointermove', function (e) {
      if (!st || e.pointerId !== st.id) return;
      var p = local(e);
      st.tr.add(p.x, p.y);
      var dx = p.x - st.x0, dy = p.y - st.y0;
      if (!st.on) {
        if (G.owner) { st = null; return; }
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dx) <= Math.abs(dy) || (dx > 0 && st.off0 === 0)) { st = null; return; }
        if (!G.claim('row')) { st = null; return; }
        st.on = true;
        st.x0 = p.x; dx = 0;
      }
      var x = st.off0 + dx;
      if (x > 0) x = rubber(x, 120) * 0.5;
      var W = wrap.clientWidth;
      if (!opts.full && x < -openW) x = -openW - rubber(-openW - x, 120) * 0.5;
      if (x < -(W - EDGE)) x = -(W - EDGE);
      layout(x);
      e.preventDefault();
    }, true);
    var end = function (e) {
      if (!st || e.pointerId !== st.id) return;
      var was = st; st = null;
      if (!was.on) return;
      var v = was.tr.v();
      var W = wrap.clientWidth;
      if (opts.full && -off > W * FULL) run(btns.length - 1);
      else if (-off > openW * 0.5 && v.x < 0.3 || v.x < -0.4) { var ro = releaseCurve(-openW - off, off > -openW ? -v.x : v.x, 220, 420); open(ro.dur, ro.ease); }
      else { var rc = releaseCurve(off, v.x, 220, 420); close(rc.dur, rc.ease); }
    };
    window.addEventListener('pointerup', end, true);
    window.addEventListener('pointercancel', end, true);
    return wrap;
  };

  // ---------------------------------------------------------------- status bar, theme
  function statusBarHTML() {
    return '<div class="sb-time">9:41</div><div class="sb-right">' +
      '<svg width="19" height="12" viewBox="0 0 19 12" aria-hidden="true"><rect x="0" y="7.5" width="3.2" height="4.5" rx=".9"/><rect x="5" y="5" width="3.2" height="7" rx=".9"/><rect x="10" y="2.5" width="3.2" height="9.5" rx=".9"/><rect x="15" y="0" width="3.2" height="12" rx=".9"/></svg>' +
      '<svg width="17" height="12" viewBox="0 0 17 12" aria-hidden="true"><path d="M8.5 2.4c2.4 0 4.6.9 6.3 2.5l1.2-1.2C13.9 1.7 11.3.6 8.5.6S3.1 1.7 1 3.7l1.2 1.2C3.9 3.3 6.1 2.4 8.5 2.4Zm0 3.5c1.4 0 2.8.5 3.8 1.5l1.2-1.2C12.2 4.9 10.4 4.1 8.5 4.1S4.8 4.9 3.5 6.2l1.2 1.2c1-1 2.4-1.5 3.8-1.5Zm0 3.4c.5 0 1 .2 1.4.6L8.5 11.3 7.1 9.9c.4-.4.9-.6 1.4-.6Z"/></svg>' +
      '<svg width="27" height="13" viewBox="0 0 27 13" aria-hidden="true"><rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" opacity=".38"/><rect x="2" y="2" width="20" height="9" rx="2.5"/><path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" opacity=".4"/></svg>' +
      '</div>';
  }

  function updateStatusBar() {
    if (!dom.status) return;
    var light = effectiveTheme() === 'dark';
    for (var i = presented.length - 1; i >= 0; i--) {
      var p = presented[i];
      if (p.closing || p.style === 'popup') continue;
      if (p.style === 'fade' || p.style === 'cover') {
        var pg = p.stack.top();
        if (pg && pg.def.statusBar) light = pg.def.statusBar === 'light';
        break;
      }
      if (p.style === 'sheet' && (p.factor || 0) > 0.5) { light = true; break; }
    }
    dom.status.classList.toggle('light', light);
    dom.status.classList.toggle('dark', !light);
    // the home indicator sits on whatever covers the bottom edge: only a full-screen presentation changes it
    var homeLight = effectiveTheme() === 'dark';
    for (var k = presented.length - 1; k >= 0; k--) {
      var q = presented[k];
      if (q.closing || q.style === 'popup') continue;
      if (q.style === 'fade' || q.style === 'cover') { var qp = q.stack.top(); if (qp && qp.def.statusBar) homeLight = qp.def.statusBar === 'light'; }
      break;
    }
    dom.screen.classList.toggle('chrome-light', homeLight);
    dom.screen.classList.toggle('chrome-dark', !homeLight);
  }

  var forcedTheme = null; // ?theme= (compare iframes, links): wins over the in-app Appearance setting
  function effectiveTheme() {
    if (forcedTheme) return forcedTheme;
    var a = window.Store && Store.state && Store.state.settings && Store.state.settings.appearance;
    return a === 'light' || a === 'dark' ? a : deviceTheme;
  }
  function applyMotion() {
    if (dom.phone) dom.phone.classList.toggle('reduce-motion', reduceMotion);
    try { window.dispatchEvent(new CustomEvent('cenzio-motion', { detail: { reduce: reduceMotion } })); } catch (e) { /* old browser */ }
  }
  function applyTheme() {
    if (dom.phone) dom.phone.setAttribute('data-theme', effectiveTheme());
    document.documentElement.setAttribute('data-device-theme', deviceTheme);
    updateStatusBar();
    if (dom.tabbar) syncTabBar(false);
    var ev; try { ev = new CustomEvent('cenzio-theme', { detail: { theme: effectiveTheme(), device: deviceTheme } }); window.dispatchEvent(ev); } catch (e) { /* old browser */ }
  }

  // ---------------------------------------------------------------- tab bar
  function buildTabBar() {
    var bar = div('tabbar');
    bar.setAttribute('role', 'tablist');
    dom.tabThumb = div('tab-thumb no-anim');
    bar.appendChild(dom.tabThumb);
    TAB_ROOTS.forEach(function (id, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tab-btn';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', TAB_LABELS[i]);
      b.innerHTML = '<span class="tab-ic">' + UI.icon(TAB_ICONS[i], 24) + '</span>';
      b.addEventListener('click', function () { App.tab(i); });
      bar.appendChild(b);
    });
    return bar;
  }
  function syncTabBar(animate) {
    var btns = dom.tabbar.querySelectorAll('.tab-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('on', i === currentTab);
      btns[i].setAttribute('aria-selected', i === currentTab ? 'true' : 'false');
    }
    // one selection capsule slides between the tabs (76 wide + 4 gap)
    var th = dom.tabThumb;
    if (!th) return;
    // a hidden page (background tab, hidden preview pane) does not run transitions: never leave the
    // capsule half way, place it directly
    th.classList.toggle('no-anim', !animate || reduceMotion || document.hidden);
    th.style.transform = 'translateX(' + (currentTab * 80) + 'px)';
    if (!animate) { reflow(th); th.classList.remove('no-anim'); }
  }

  // ---------------------------------------------------------------- fit the phone in the window
  function fit() {
    if (!dom.phone) return;
    var small = window.innerWidth < 500 && !document.documentElement.classList.contains('embed');
    document.documentElement.classList.toggle('bare-phone', small);
    var holder = dom.phone.parentElement;
    if (small) { dom.phone.style.transform = ''; scale = 1; if (holder) { holder.style.height = ''; holder.style.width = ''; } return; }
    // measure against the window, not the holder: the holder's size is set below, so reading it back
    // would shrink the phone on every call and never let it grow again
    var embed = document.documentElement.classList.contains('embed');
    var controls = document.querySelector('.controls');
    var shown = !embed && controls && controls.offsetWidth > 0;
    var stacked = shown && window.innerWidth < 900; // index.html puts the controls in a bar above the phone
    var availW, availH;
    if (embed) { availW = window.innerWidth; availH = window.innerHeight; }
    else if (stacked) {
      var hl = document.getElementById('hintLine');
      availW = window.innerWidth - 24;
      availH = window.innerHeight - 24 - controls.offsetHeight - 12 - (hl && hl.offsetHeight ? hl.offsetHeight + 8 : 0);
    }
    // wide: index.html centres the phone between two equal side columns (controls | phone | empty)
    else { availW = window.innerWidth - (shown ? 2 * (controls.offsetWidth + 40) : 0) - 40; availH = window.innerHeight - 40; }
    var s = Math.min(1, availH / 876, availW / 417);
    scale = s;
    dom.phone.style.transform = s < 1 ? 'scale(' + s + ')' : '';
    if (holder) { holder.style.height = (876 * s) + 'px'; holder.style.width = (417 * s) + 'px'; }
  }

  // ---------------------------------------------------------------- live re-render
  var liveQueued = false;
  function allPages() {
    var out = [];
    tabs.forEach(function (st) { out = out.concat(st.pages); });
    presented.forEach(function (p) { out = out.concat(p.stack.pages); });
    return out;
  }
  function onStoreChange() {
    applyTheme();
    if (liveQueued) return;
    liveQueued = true;
    Promise.resolve().then(function () {
      liveQueued = false;
      allPages().forEach(function (pg) { if (pg.def.live && pg.el.isConnected) renderPage(pg); });
    });
  }

  // ---------------------------------------------------------------- software keyboard
  // iOS 26 style keyboard inside the phone. Shows when a text field in the phone gets focus, hides on
  // blur, on Return with "done", and when its sheet/page goes away. Keys type into the focused field
  // through execCommand('insertText'), so the field's own input/keydown handlers run as for real typing.
  // Height: 291 pt keys + 34 pt home-indicator inset on 393 x 852. Motion: 250 ms keyboard curve, driven
  // per frame (transform only) so [data-kb-ride] bars (bottom safe-area insets) follow it in the same frame.
  // Screens can listen for 'kb:show' / 'kb:hide' (bubbling CustomEvents on the field, detail
  // { height, duration, reduce }). A [data-kb-ride] element must be a position:sticky bottom bar; the
  // keyboard spacer that lets the page scroll above the keyboard goes right before it.
  // Optional data-kb-ride-h="<pt>" on that bar: its visible height while riding, used to reveal the field.
  var KB_H = 325;
  var KB_MS = 250;
  var KB_EASE = 'cubic-bezier(.38,.7,.125,1)';
  function bezier(x1, y1, x2, y2) {
    function s(t, a, b) { var u = 1 - t; return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t; }
    function d(t, a, b) { var u = 1 - t; return 3 * u * u * a + 6 * u * t * (b - a) + 3 * t * t * (1 - b); }
    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      var t = x;
      for (var i = 0; i < 8; i++) {
        var e = s(t, x1, x2) - x, dd = d(t, x1, x2);
        if (Math.abs(e) < 1e-5 || Math.abs(dd) < 1e-6) break;
        t = clamp(t - e / dd, 0, 1);
      }
      return s(t, y1, y2);
    };
  }
  var kbCurve = bezier(0.38, 0.7, 0.125, 1);
  var KB_ICON = {
    shift: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3.6 3.4 12.4h4.9v7.3h7.4v-7.3h4.9Z"/></svg>',
    shiftOn: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3.6 3.4 12.4h4.9v7.3h7.4v-7.3h4.9Z"/></svg>',
    shiftLock: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 2.6 3.4 11.2h4.9v5.3h7.4v-5.3h4.9Z"/><path d="M8.3 20.4h7.4" fill="none" stroke-linecap="round" stroke-width="2"/></svg>',
    del: '<svg width="25" height="22" viewBox="0 0 26 22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M8.6 3.2h13.2a2 2 0 0 1 2 2v11.6a2 2 0 0 1-2 2H8.6L2.2 11Z"/><path d="m11.6 7.4 7.2 7.2m0-7.2-7.2 7.2"/></svg>',
    emoji: '<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="9.2"/><path d="M8.2 14.2a4.6 4.6 0 0 0 7.6 0"/><circle cx="9" cy="9.8" r="1.05" fill="currentColor" stroke="none"/><circle cx="15" cy="9.8" r="1.05" fill="currentColor" stroke="none"/></svg>'
  };
  var KB_ROWS = {
    letters: ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'],
    numbers: ['1234567890', '-/:;()$&@"', ".,?!'"],
    symbols: ['[]{}#%^*+=', '_\\|~<>€£¥•', ".,?!'"]
  };
  var PAD_SUB = { 2: 'ABC', 3: 'DEF', 4: 'GHI', 5: 'JKL', 6: 'MNO', 7: 'PQRS', 8: 'TUV', 9: 'WXYZ' };
  var BLUE_RET = { done: 1, go: 1, search: 1, send: 1 };
  var kb = { el: null, body: null, pop: null, shown: false, field: null, mode: 'abc', page: 'letters', shift: 'off',
             lastShift: 0, y: KB_H + 12, rideY: KB_H + 12, anim: null, fade: null, raf: 0, rides: [], spacer: null,
             scroller: null, pageEl: null, lastChange: 0, pressed: null, repeat: null, hideTimer: 0 };

  function kbIsField(el) {
    if (!el || !el.matches || !dom.screen || !dom.screen.contains(el)) return false;
    if (el.disabled || el.readOnly) return false;
    if ((el.getAttribute('inputmode') || '').toLowerCase() === 'none') return false;
    if (el.tagName === 'TEXTAREA') return true;
    if (el.isContentEditable) return true;
    if (el.tagName !== 'INPUT') return false;
    return ['text', 'search', 'email', 'url', 'tel', 'number', 'password'].indexOf((el.type || 'text').toLowerCase()) >= 0;
  }
  function kbModeOf(f) {
    var im = (f.getAttribute('inputmode') || '').toLowerCase(), ty = (f.type || '').toLowerCase();
    if (im === 'decimal' || im === 'numeric' || im === 'tel' || ty === 'number' || ty === 'tel') return im === 'decimal' ? 'decimal' : (im === 'tel' || ty === 'tel' ? 'tel' : 'numeric');
    return 'abc';
  }
  function kbHint(f) { return ((f && f.getAttribute('enterkeyhint')) || '').toLowerCase(); }
  function kbRetLabel(f) {
    var h = kbHint(f);
    return { done: 'done', go: 'go', next: 'next', previous: 'previous', search: 'search', send: 'send' }[h] || 'return';
  }
  function kbCaret(f) {
    var v = f.value == null ? (f.textContent || '') : f.value;
    var pos = v.length;
    try { if (f.selectionStart != null) pos = f.selectionStart; } catch (e) { /* number inputs */ }
    return v.slice(0, pos);
  }
  // iOS auto-capitalization: sentences by default, words / none / characters from autocapitalize
  function kbAutoCap(f) {
    if (!f) return false;
    var ty = (f.type || '').toLowerCase();
    var ac = (f.getAttribute('autocapitalize') || '').toLowerCase();
    if (ac === 'none' || ac === 'off' || ty === 'email' || ty === 'url' || ty === 'password') return false;
    if (ac === 'characters') return true;
    var before = kbCaret(f);
    if (ac === 'words') return before === '' || /\s$/.test(before);
    return /^\s*$/.test(before) || /[.!?]\s+$/.test(before);
  }
  function kbSyncShift() {
    if (kb.shift === 'lock' || kb.mode !== 'abc') return;
    kb.shift = kbAutoCap(kb.field) ? 'on' : 'off';
  }

  function kbKey(cls, attrs, inner) { return '<div class="kb-key ' + cls + '" ' + attrs + '>' + inner + '</div>'; }
  function kbRender() {
    var f = kb.field, html = '';
    if (kb.mode !== 'abc') {
      var lbl = kbHint(f) === 'next' ? 'Next' : 'Done';
      html += '<div class="kb-tool"><div class="kb-done kb-key" data-act="ret">' + lbl + '</div></div><div class="kb-pad">';
      for (var n = 1; n <= 9; n++) html += kbKey('kb-pk', 'data-k="' + n + '"', '<b>' + n + '</b>' + (PAD_SUB[n] ? '<small>' + PAD_SUB[n] + '</small>' : ''));
      var extra = kb.mode === 'decimal' ? '.' : (kb.mode === 'tel' ? '+' : '');
      html += extra ? kbKey('kb-pk flat', 'data-k="' + extra + '"', '<b>' + extra + '</b>') : '<div></div>';
      html += kbKey('kb-pk', 'data-k="0"', '<b>0</b>');
      html += kbKey('kb-pk flat', 'data-act="del"', KB_ICON.del) + '</div>';
      kb.body.innerHTML = html;
      kb.el.className = 'kb pad' + (kb.el.classList.contains('on') ? ' on' : '');
      return;
    }
    var word = (kbCaret(f).match(/\S+$/) || [''])[0];
    html += '<div class="kb-bar"><div class="kb-sug"></div><div class="kb-sug kb-key" data-act="sugg">' +
      (word ? '“' + esc(word) + '”' : '') + '</div><div class="kb-sug"></div></div><div class="kb-rows">';
    var rows = KB_ROWS[kb.page], up = kb.shift !== 'off' && kb.page === 'letters';
    html += '<div class="kb-row">' + rows[0].split('').map(function (c) { var ch = up ? c.toUpperCase() : c; return kbKey('kb-ch', 'data-k="' + esc(ch) + '"', esc(ch)); }).join('') + '</div>';
    html += '<div class="kb-row">' + rows[1].split('').map(function (c) { var ch = up ? c.toUpperCase() : c; return kbKey('kb-ch', 'data-k="' + esc(ch) + '"', esc(ch)); }).join('') + '</div>';
    var left = kb.page === 'letters'
      ? kbKey('kb-fn kb-shift' + (kb.shift !== 'off' ? ' on' : ''), 'data-act="shift"', kb.shift === 'lock' ? KB_ICON.shiftLock : (kb.shift === 'on' ? KB_ICON.shiftOn : KB_ICON.shift))
      : kbKey('kb-fn kb-lbl kb-side', 'data-act="' + (kb.page === 'numbers' ? 'sym' : 'num') + '"', kb.page === 'numbers' ? '#+=' : '123');
    html += '<div class="kb-row kb-row3' + (kb.page === 'letters' ? '' : ' wide') + '">' + left + '<div class="kb-mid">' +
      rows[2].split('').map(function (c) { var ch = up ? c.toUpperCase() : c; return kbKey('kb-ch', 'data-k="' + esc(ch) + '"', esc(ch)); }).join('') +
      '</div>' + kbKey('kb-fn kb-del', 'data-act="del"', KB_ICON.del) + '</div>';
    var ret = kbRetLabel(f);
    html += '<div class="kb-row">' + kbKey('kb-fn kb-lbl kb-123', 'data-act="' + (kb.page === 'letters' ? 'num' : 'abc') + '"', kb.page === 'letters' ? '123' : 'ABC') +
      kbKey('kb-space kb-lbl', 'data-act="space"', 'space') +
      kbKey('kb-fn kb-lbl kb-ret' + (BLUE_RET[kbHint(f)] ? ' blue' : ''), 'data-act="ret"', ret) + '</div></div>';
    html += '<div class="kb-foot"><span>' + KB_ICON.emoji + '</span><span>' + UI.icon('microphone', 26) + '</span></div>';
    kb.body.innerHTML = html;
    kb.el.className = 'kb' + (kb.el.classList.contains('on') ? ' on' : '');
  }

  // ---- typing
  function kbFocusField() {
    var f = kb.field;
    if (f && document.activeElement !== f && f.isConnected) { try { f.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
    return f;
  }
  function kbInsert(text) {
    var f = kbFocusField(); if (!f) return;
    var ok = false;
    try { ok = document.execCommand('insertText', false, text); } catch (e) { ok = false; }
    if (!ok) {
      try {
        if (f.selectionStart != null) f.setRangeText(text, f.selectionStart, f.selectionEnd, 'end');
        else f.value += text;
      } catch (e2) { f.value += text; }
      f.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
    }
  }
  function kbDelete() {
    var f = kbFocusField(); if (!f) return;
    var ok = false;
    try { ok = document.execCommand('delete', false); } catch (e) { ok = false; }
    if (!ok) {
      var s = null, e2 = null;
      try { s = f.selectionStart; e2 = f.selectionEnd; } catch (x) { /* ignore */ }
      if (s == null) f.value = f.value.slice(0, -1);
      else if (s !== e2) f.setRangeText('', s, e2, 'end');
      else if (s > 0) f.setRangeText('', s - 1, s, 'end');
      f.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
    }
  }
  function kbTextFields(scope) {
    return [].slice.call(scope.querySelectorAll('input, textarea')).filter(function (x) { return kbIsField(x) && x.offsetParent !== null; });
  }
  // Return: the field's own keydown handler runs first (as with a real key); if it did not take the
  // key, "next" moves to the next text field, a textarea without a hint gets a new line, else it closes.
  function kbReturn() {
    var f = kbFocusField(); if (!f) return;
    var init = { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true };
    var go = f.dispatchEvent(new KeyboardEvent('keydown', init));
    f.dispatchEvent(new KeyboardEvent('keyup', init));
    if (!go || document.activeElement !== f) { kbCheckFocus(); return; }
    var h = kbHint(f);
    if (f.tagName === 'TEXTAREA' && (!h || h === 'enter')) { kbInsert('\n'); return; }
    if (h === 'next') {
      var scope = f.closest('.page') || dom.screen, list = kbTextFields(scope), i = list.indexOf(f);
      if (i >= 0 && list[i + 1]) { list[i + 1].focus({ preventScroll: true }); return; }
    }
    if (f.form && h !== 'next') { try { f.form.requestSubmit(); } catch (e) { /* ignore */ } }
    f.blur();
    kbCheckFocus();
  }
  function kbCommit(key) {
    if (!key) return;
    var act = key.getAttribute('data-act'), ch = key.getAttribute('data-k');
    if (ch != null) {
      kbInsert(ch);
      if (kb.mode === 'abc' && kb.shift === 'on') kb.shift = 'off';
      if (kb.page !== 'letters' && ch === "'") kb.page = 'letters';
    } else if (act === 'space') {
      kbInsert(' ');
      if (kb.page !== 'letters') kb.page = 'letters';
    } else if (act === 'sugg') {
      if (key.textContent) kbInsert(' ');
    } else if (act === 'ret') { kbReturn(); return; }
    else if (act === 'num') kb.page = 'numbers';
    else if (act === 'sym') kb.page = 'symbols';
    else if (act === 'abc') kb.page = 'letters';
    else return;
    if (kb.shown) { kbSyncShift(); kbRender(); }
  }
  function kbShowPop(key) {
    var p = kb.pop;
    if (!key || !key.classList.contains('kb-ch')) { p.style.display = 'none'; return; }
    var kr = key.getBoundingClientRect(), br = kb.el.getBoundingClientRect(), k = br.width / kb.el.offsetWidth || 1;
    var x = (kr.left - br.left) / k, y = (kr.top - br.top) / k, w = kr.width / k, h = kr.height / k;
    var pw = w + 22, left = clamp(x + w / 2 - pw / 2, 2, kb.el.offsetWidth - pw - 2);
    p.textContent = key.getAttribute('data-k');
    p.style.cssText = 'display:block;left:' + left + 'px;top:' + (y - 56) + 'px;width:' + pw + 'px;height:' + (h + 56) + 'px';
  }
  function kbPress(key) {
    if (kb.pressed === key) return;
    if (kb.pressed) kb.pressed.classList.remove('down');
    kb.pressed = key;
    if (key) key.classList.add('down');
    kbShowPop(key);
  }
  function kbStopRepeat() { if (kb.repeat) { clearTimeout(kb.repeat); kb.repeat = null; } }
  function kbKeyAt(e) {
    var t = document.elementFromPoint(e.clientX, e.clientY);
    var key = t && t.closest ? t.closest('.kb-key') : null;
    return key && kb.el.contains(key) ? key : null;
  }
  function kbBindInput(el) {
    // keep focus in the field: no mouse focus change, no gesture handling by the screen underneath
    el.addEventListener('mousedown', function (e) { e.preventDefault(); });
    el.addEventListener('wheel', function (e) { e.stopPropagation(); e.preventDefault(); }, { passive: false });
    el.addEventListener('click', function (e) { e.stopPropagation(); });
    el.addEventListener('pointerdown', function (e) {
      e.stopPropagation(); e.preventDefault();
      if (!kb.shown) return;
      try { el.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      var key = e.target.closest ? e.target.closest('.kb-key') : null;
      if (!key) return;
      var act = key.getAttribute('data-act');
      // iOS acts on touch-down for shift and delete (delete repeats while held)
      if (act === 'shift') {
        var now = Date.now();
        if (kb.shift === 'lock') kb.shift = 'off';
        else if (now - kb.lastShift < 320) kb.shift = 'lock';
        else kb.shift = kb.shift === 'on' ? 'off' : 'on';
        kb.lastShift = now;
        kbRender(); return;
      }
      if (act === 'del') {
        key.classList.add('down');
        kbDelete();
        var rep = function (d) { kb.repeat = setTimeout(function () { kbDelete(); rep(85); }, d); };
        kbStopRepeat(); rep(450);
        kb.pressed = key;
        return;
      }
      kbPress(key);
    });
    el.addEventListener('pointermove', function (e) {
      if (!kb.pressed || kb.repeat) return;
      if (e.buttons === 0 && e.pointerType === 'mouse') return;
      kbPress(kbKeyAt(e));
    });
    var end = function (commit) {
      return function (e) {
        e.stopPropagation();
        kbStopRepeat();
        var key = kb.pressed;
        kbPress(null);
        if (key) key.classList.remove('down');
        if (commit && key && key.getAttribute('data-act') !== 'del') kbCommit(key);
        if (kb.shown && kb.mode === 'abc') {
          var was = kb.shift; kbSyncShift();
          if (was !== kb.shift) { kbRender(); return; }
          var sug = kb.body.querySelector('[data-act="sugg"]');
          var word = kb.field ? (kbCaret(kb.field).match(/\S+$/) || [''])[0] : '';
          if (sug) sug.textContent = word ? '“' + word + '”' : '';
        }
      };
    };
    el.addEventListener('pointerup', end(true));
    el.addEventListener('pointercancel', end(false));
  }

  // ---- layout: spacer (keyboard safe area) and riding bars
  function kbScale() { var r = dom.screen.getBoundingClientRect(); return { top: r.top, k: r.height / (dom.screen.offsetHeight || 852) || 1 }; }
  // where el will sit once its presentation finishes sliding (sheets present from below)
  function kbFinalShift(el) {
    var layer = el.closest ? el.closest('.pres') : null;
    if (!layer || !layer._pres || layer._pres.closing) return 0;
    var p = layer._pres, live = 0;
    try { live = new DOMMatrixReadOnly(getComputedStyle(layer).transform).m42; } catch (e) { live = 0; }
    var fin = p.style === 'sheet' ? (p.off || 0) : 0;
    return (p.style === 'sheet' || p.style === 'cover') ? fin - live : 0;
  }
  function kbAttach(f) {
    var page = f.closest('.page');
    if (page === kb.pageEl) return;
    kbDetach();
    kb.pageEl = page;
    if (!page) return;
    kb.rides = [].slice.call(page.querySelectorAll('[data-kb-ride]'));
    var sc = f.closest('.scroller');
    kb.scroller = sc;
    if (!sc) return;
    var sp = div('kb-spacer');
    sp.setAttribute('aria-hidden', 'true');
    if (kb.rides.length && sc.contains(kb.rides[0])) {
      sp.style.height = KB_H + 'px';
      kb.rides[0].parentNode.insertBefore(sp, kb.rides[0]);
    } else {
      var pad = parseFloat(getComputedStyle(sc).paddingBottom) || 0;
      sp.style.height = Math.max(0, KB_H - pad) + 'px';
      (sc.querySelector('.scroll-inner') || sc).appendChild(sp);
    }
    kb.spacer = sp;
  }
  function kbDetach() {
    if (kb.spacer) kb.spacer.remove();
    kb.rides.forEach(function (r) { r.style.transform = ''; r._kbLift = 0; });
    kb.spacer = null; kb.scroller = null; kb.pageEl = null; kb.rides = [];
  }
  // scroll the focused field into the space between the nav bar and the keyboard (or the riding bar)
  function kbReveal(f) {
    var sc = kb.scroller; if (!sc || !f.isConnected) return;
    var m = kbScale(), shift = kbFinalShift(f);
    var r = f.getBoundingClientRect();
    var top = (r.top - m.top) / m.k + shift, bottom = (r.bottom - m.top) / m.k + shift;
    var rideH = 0;
    // data-kb-ride-h: the bar's height while it rides (a bar that keeps a taller box and only shows a
    // compact strip on the keyboard says so here, so fields are not pushed further up than needed)
    kb.rides.forEach(function (x) {
      var own = parseFloat(x.getAttribute('data-kb-ride-h'));
      rideH = Math.max(rideH, own > 0 ? own : x.getBoundingClientRect().height / m.k);
    });
    var page = f.closest('.page'), nav = page && page.querySelector(':scope > .nav');
    var navB = nav ? (nav.getBoundingClientRect().bottom - m.top) / m.k + shift : STATUS_H;
    var visTop = navB + 8, visBottom = screenH() - KB_H - rideH - 8;
    var delta = bottom > visBottom ? bottom - visBottom : (top < visTop ? top - visTop : 0);
    if (Math.abs(delta) < 1) return;
    stopMomentum();
    sc.scrollTo({ top: sc.scrollTop + delta, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  // ---- motion
  function kbSetY(y) {
    kb.y = y;
    kb.el.style.transform = 'translate3d(0,' + y.toFixed(2) + 'px,0)';
  }
  // bars ride on the keyboard: lifted by as much as the keyboard covers them, never more than the
  // keyboard's own rise, so they enter and leave with it and never detach from their sheet
  function kbRideFrame() {
    if (!kb.rides.length) return false;
    var m = kbScale(), overlap = Math.max(0, KB_H - kb.rideY), kbTop = screenH() - overlap, changed = false;
    kb.rides.forEach(function (r) {
      if (!r.isConnected) return;
      var cur = r._kbLift || 0;
      // measured where its presentation will rest, so a still-sliding sheet never pushes it past the keyboard
      var natural = (r.getBoundingClientRect().bottom - m.top) / m.k + cur + kbFinalShift(r);
      var lift = clamp(natural - kbTop, 0, overlap);
      if (Math.abs(lift - cur) > 0.05) {
        r._kbLift = lift;
        r.style.transform = lift > 0.05 ? 'translate3d(0,' + (-lift).toFixed(2) + 'px,0)' : '';
        changed = true;
      }
    });
    return changed;
  }
  function kbTick(now) {
    kb.raf = 0;
    var a = kb.anim;
    if (a) {
      var x = clamp((now - a.t0) / a.dur, 0, 1);
      if (a.fade) {
        // Reduce Motion: the keyboard stays in place while it fades; bars jump while they are faded out
        if (a.to === 0 || x >= 1) kbSetY(a.to);
        kb.rideY = now - a.t0 >= 90 ? a.to : a.from;
      } else {
        kbSetY(a.from + (a.to - a.from) * kbCurve(x));
        kb.rideY = kb.y;
      }
      if (x >= 1) { kb.anim = null; if (a.done) a.done(); }
    }
    if (kbRideFrame()) kb.lastChange = now;
    // keep following while the keyboard moves, or while a bar still moves with its sheet (presentation
    // still sliding)
    if (kb.anim || now - kb.lastChange < 160) kb.raf = requestAnimationFrame(kbTick);
  }
  function kbRun() { if (!kb.raf) kb.raf = requestAnimationFrame(kbTick); }
  function kbAnimate(to, done) {
    var now = performance.now();
    kb.lastChange = now;
    if (kb.fade) { kb.fade.cancel(); kb.fade = null; }
    if (reduceMotion) {
      // Reduce Motion: short cross-fade in place; bars fade out, move while invisible, fade back in
      var from = kb.anim && kb.anim.fade ? kb.anim.to : kb.y;
      kb.anim = { from: from, to: to, t0: now, dur: 200, fade: true, done: function () {
        if (done) done();
        // drop the finished fade either way: a filled opacity animation left on .kb makes it a backdrop
        // root, and the keyboard glass (and a strip joined to it) would stop frosting
        if (kb.fade) { kb.fade.cancel(); kb.fade = null; }
      } };
      kb.fade = kb.el.animate([{ opacity: to === 0 ? 0 : 1 }, { opacity: to === 0 ? 1 : 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' });
      kb.rides.forEach(function (r) { r.animate([{ opacity: 1 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], { duration: 200, easing: 'ease-in-out' }); });
    } else {
      kb.anim = { from: kb.y, to: to, t0: now, dur: KB_MS, done: done };
    }
    kbRun();
  }
  function kbEmit(type, target) {
    var t = target && target.isConnected ? target : kb.pageEl;
    if (!t) return;
    try { t.dispatchEvent(new CustomEvent(type, { bubbles: true, detail: { height: KB_H, duration: reduceMotion ? 200 : KB_MS, easing: KB_EASE, reduce: reduceMotion } })); } catch (e) { /* ignore */ }
  }
  function kbShow(f) {
    clearTimeout(kb.hideTimer);
    var fresh = !kb.shown;
    var changed = kb.field !== f;
    kb.field = f;
    kb.mode = kbModeOf(f);
    if (changed) { kb.page = 'letters'; if (kb.shift !== 'lock') kb.shift = 'off'; }
    kbSyncShift();
    kbRender();
    kbAttach(f);
    if (fresh) {
      kb.shown = true;
      kb.el.classList.add('on');
      dom.screen.classList.add('kb-up');
      kbEmit('kb:show', f);
      kbAnimate(0);
    }
    kbReveal(f);
  }
  function kbHide() {
    if (!kb.shown) return;
    kb.shown = false;
    kbStopRepeat(); kbPress(null);
    var f = kb.field;
    kbEmit('kb:hide', f);
    // give back the scroll room smoothly before the spacer goes away
    var sc = kb.scroller, sp = kb.spacer;
    if (sc && sp && sp.isConnected) {
      var max = sc.scrollHeight - sp.offsetHeight - sc.clientHeight;
      if (sc.scrollTop > max) sc.scrollTo({ top: Math.max(0, max), behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    kbAnimate(KB_H + 12, function () {
      if (kb.shown) return;
      kb.el.classList.remove('on');
      dom.screen.classList.remove('kb-up');
      kbDetach();
      kb.field = null;
    });
  }
  // after a blur or a focus move: follow the new text field, or hide
  function kbCheckFocus() {
    clearTimeout(kb.hideTimer);
    kb.hideTimer = setTimeout(function () {
      var a = document.activeElement;
      if (kbIsField(a)) { if (a !== kb.field || !kb.shown) kbShow(a); } else kbHide();
    }, 0);
  }
  // a sheet, page or tab that is going away takes the keyboard with it
  function kbRelease(el) {
    var a = document.activeElement;
    if (el && a && el.contains(a) && kbIsField(a)) a.blur();
    if (kb.shown && kb.field && el && el.contains(kb.field)) kbHide();
  }
  function kbInit() {
    var el = div('kb');
    el.setAttribute('aria-hidden', 'true');
    el.appendChild(div('kb-glass'));
    kb.body = div('kb-body');
    el.appendChild(kb.body);
    kb.pop = div('kb-pop');
    el.appendChild(kb.pop);
    kb.el = el;
    kbSetY(KB_H + 12);
    kbBindInput(el);
    dom.screen.addEventListener('focusin', function (e) { if (kbIsField(e.target)) kbShow(e.target); });
    dom.screen.addEventListener('focusout', kbCheckFocus);
    // physical typing: keep shift and the suggestion in step, flash the matching key
    dom.screen.addEventListener('input', function (e) {
      if (!kb.shown || e.target !== kb.field || kb.pressed) return;
      var was = kb.shift; kbSyncShift();
      if (was !== kb.shift || kb.mode === 'abc') kbRender();
    });
    // caret moves (tap inside the text): auto-shift follows the new position
    document.addEventListener('selectionchange', function () {
      if (!kb.shown || kb.pressed || kb.mode !== 'abc' || document.activeElement !== kb.field) return;
      var was = kb.shift; kbSyncShift();
      if (was !== kb.shift) kbRender();
    });
    document.addEventListener('keydown', function (e) {
      if (!kb.shown || !e.isTrusted || e.metaKey || e.ctrlKey) return;
      var sel = e.key === ' ' ? '[data-act="space"]' : e.key === 'Backspace' ? '[data-act="del"]' : e.key === 'Enter' ? '[data-act="ret"]' :
        (e.key.length === 1 ? '[data-k="' + (window.CSS && CSS.escape ? CSS.escape(e.key) : e.key) + '"], [data-k="' + (window.CSS && CSS.escape ? CSS.escape(e.key.toLowerCase()) : e.key) + '"], [data-k="' + (window.CSS && CSS.escape ? CSS.escape(e.key.toUpperCase()) : e.key) + '"]' : null);
      var key = sel && kb.body.querySelector(sel);
      if (!key) return;
      key.classList.add('down');
      setTimeout(function () { key.classList.remove('down'); }, 110);
    });
    // a field removed while focused (re-render) gets no blur in every browser
    setInterval(function () {
      if (kb.shown && (!kb.field || !kb.field.isConnected)) {
        var a = document.activeElement;
        if (kbIsField(a)) kbShow(a); else kbHide();
      }
    }, 500);
    return el;
  }
  UI.keyboard = {
    height: KB_H, duration: KB_MS, easing: KB_EASE,
    isShown: function () { return kb.shown; },
    hide: function () { var a = document.activeElement; if (kbIsField(a)) a.blur(); kbHide(); }
  };

  // ---------------------------------------------------------------- App
  var App = {};
  App.screens = screens;
  App.register = function (id, def) {
    if (!id || !def) return;
    screens[id] = def;
  };
  App.push = function (id, params) { return topStack().push(id, params); };
  App.pop = function () { return topStack().pop(); };
  App.popToRoot = function () { return topStack().popToRoot(); };
  App.present = function (id, params, opts) {
    opts = opts || {};
    var style = opts.style || 'sheet';
    if (['sheet', 'cover', 'popup', 'fade'].indexOf(style) < 0) style = 'sheet';
    var p = buildPres(style, opts);
    p.detents = (opts.detents && opts.detents.length) ? opts.detents.slice() : ['large'];
    var promise = new Promise(function (resolve) { p.resolve = resolve; });
    emitNav({ t: 'present', id: id, params: params || {}, opts: { style: style, detents: p.detents, dismissible: opts.dismissible } });
    presented.push(p);
    p.stack.root(id, params);
    presentIn(p);
    return promise;
  };
  App.dismiss = function (result) {
    var p = presented[presented.length - 1];
    return p ? dismissPres(p, result) : Promise.resolve();
  };
  App.dismissAll = function () {
    var p = presented[0];
    return p ? dismissPres(p) : Promise.resolve();
  };
  App.tab = function (i) {
    i = clamp(i | 0, 0, 3);
    var st = tabs[i];
    if (!st) return;
    if (i === currentTab) {
      if (st.pages.length > 1) st.popToRoot();
      else {
        var sc = st.top() && st.top().scroller;
        if (sc) { stopMomentum(); sc.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); }
      }
      return;
    }
    emitNav({ t: 'tab', i: i });
    var prev = tabs[currentTab];
    kbRelease(prev.container);
    prev.container.classList.remove('active');
    var pt = prev.top(); if (pt) call(pt.def.onHide, pt.def, [pt.el]);
    currentTab = i;
    st.container.classList.add('active');
    syncTabBar(true);
    var top = st.top(); if (top) call(top.def.onShow, top.def, [top.el, top.params]);
  };
  App.currentTab = function () { return currentTab; };
  App.alert = alert;
  App.actionSheet = actionSheet;
  App.toast = toast;
  // the outside Light/Dark switch is the device setting: it always wins, so the in-app
  // Appearance goes back to System
  App.setTheme = function (t) {
    deviceTheme = t === 'light' ? 'light' : 'dark';
    forcedTheme = null;
    try { localStorage.setItem('cenzio-mockup-theme', deviceTheme); } catch (e) { /* ignore */ }
    var a = window.Store && Store.state && Store.state.settings && Store.state.settings.appearance;
    if (a && a !== 'system' && Store.setSetting) Store.setSetting('appearance', 'system');
    applyTheme();
  };
  App.reduceMotion = function () { return reduceMotion; };
  App.theme = function () { return effectiveTheme(); };
  App.showOnboarding = function () {
    if (!screens.onboarding) { console.warn('App.showOnboarding: no "onboarding" screen'); return Promise.resolve(); }
    for (var i = 0; i < presented.length; i++) if (presented[i].stack.pages[0] && presented[i].stack.pages[0].id === 'onboarding') return Promise.resolve();
    return App.present('onboarding', {}, { style: 'fade', dismissible: false });
  };
  App.reset = function () {
    UI.keyboard.hide();
    while (presented.length) finishPres(presented[presented.length - 1]);
    tabs.forEach(function (st, i) {
      st.destroy();
      st.container.innerHTML = '';
      st.root(TAB_ROOTS[i], {});
    });
  };

  function placeholder(id, i) {
    return {
      title: TAB_LABELS[i], largeTitle: true, tab: i,
      render: function () {
        return UI.el('<div class="empty-state">' + UI.icon(TAB_ICONS[i], 44) + '<div class="title">' + TAB_LABELS[i] + '</div><div class="text">This screen is not built yet (' + id + ').</div></div>');
      }
    };
  }

  function buildDom() {
    var phone = document.getElementById('phone') || document.querySelector('.phone');
    if (!phone) { phone = div('phone'); phone.id = 'phone'; document.body.appendChild(phone); }
    dom.phone = phone;
    phone.innerHTML = '';
    var screen = div('screen');
    var appRoot = div('app-root');
    var tabsEl = div('tabs');
    appRoot.appendChild(tabsEl);
    dom.tabbar = buildTabBar();
    appRoot.appendChild(dom.tabbar);
    dom.rootDim = div('root-dim');
    appRoot.appendChild(dom.rootDim);
    var overlay = div('overlay');
    var status = div('statusbar', statusBarHTML());
    var island = div('island');
    var home = div('home-indicator');
    screen.appendChild(appRoot);
    screen.appendChild(overlay);
    dom.screen = screen;
    screen.appendChild(kbInit());
    screen.appendChild(status);
    screen.appendChild(island);
    screen.appendChild(home);
    phone.appendChild(screen);
    dom.screen = screen; dom.appRoot = appRoot; dom.tabs = tabsEl; dom.overlay = overlay; dom.status = status;
    screen.addEventListener('pointerdown', onDown);
    screen.addEventListener('wheel', onWheel, { passive: false });
    // While the page is hidden the browser can freeze CSS transitions half way (status bar left gray,
    // tab capsule left between tabs). .snap turns transitions off while hidden and for one frame after.
    var snap = function () {
      if (!dom.phone) return;
      if (document.hidden) { dom.phone.classList.add('snap'); return; }
      dom.phone.classList.add('snap');
      syncTabBar(false);
      requestAnimationFrame(function () { requestAnimationFrame(function () { if (!document.hidden) dom.phone.classList.remove('snap'); }); });
    };
    document.addEventListener('visibilitychange', snap);
    if (document.hidden) snap();
    screen.addEventListener('click', onClickCapture, true);
    screen.addEventListener('dragstart', function (e) { e.preventDefault(); });
    document.addEventListener('pointerdown', function (e) {
      if (openSwipe && !(e.target.closest && e.target.closest('.swipe-wrap'))) openSwipe.close();
    }, true);
  }

  App.start = function () {
    if (started) return;
    started = true;
    TAB_ROOTS.forEach(function (id, i) { if (!screens[id]) screens[id] = placeholder(id, i); });
    console.log('[Cenzio mockup] registered screens: ' + Object.keys(screens).join(', '));

    var q = new URLSearchParams(location.search);
    var saved = null;
    try { saved = localStorage.getItem('cenzio-mockup-theme'); } catch (e) { /* ignore */ }
    deviceTheme = q.get('theme') === 'light' || q.get('theme') === 'dark' ? q.get('theme') : (saved || 'dark');
    forcedTheme = q.get('theme') === 'light' || q.get('theme') === 'dark' ? q.get('theme') : null;

    buildDom();
    applyMotion();
    if (motionQuery && !forceReduce) {
      var onMotion = function (e) { reduceMotion = e.matches; applyMotion(); };
      if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotion);
      else if (motionQuery.addListener) motionQuery.addListener(onMotion);
    }
    applyTheme();
    TAB_ROOTS.forEach(function (id, i) {
      var c = div('stack tab-stack');
      dom.tabs.appendChild(c);
      var st = new Stack(c, { kind: 'tab', navTop: STATUS_H, navH: NAV_H, bottom: TAB_CLEAR });
      tabs.push(st);
      st.root(id, {});
    });
    var startTab = parseInt(q.get('tab'), 10);
    currentTab = startTab >= 0 && startTab <= 3 ? startTab : 0;
    tabs[currentTab].container.classList.add('active');
    syncTabBar();
    var top = tabs[currentTab].top();
    if (top) call(top.def.onShow, top.def, [top.el, top.params]);

    if (window.Store && Store.on) Store.on(onStoreChange);
    window.addEventListener('resize', function () { fit(); if (dom.tabbar) syncTabBar(false); });
    fit();
    document.addEventListener('keydown', function (e) {
      var al = dom.screen.querySelector('.alert-layer.in');
      var as = dom.screen.querySelector('.asheet-layer.in');
      if (e.key === 'Escape') {
        if (al) { var c = al.querySelector('.alert-btn.cancel'); if (c) c.click(); return; }
        if (as) { as.querySelector('.asheet-btn.cancel').click(); return; }
        var p = presented[presented.length - 1];
        if (p && p.dismissible) dismissPres(p);
      } else if (e.key === 'Enter' && al) {
        // Return = the one non-cancel, non-destructive button (or the only button)
        var btns = [].slice.call(al.querySelectorAll('.alert-btn'));
        var def = btns.length === 1 ? btns : btns.filter(function (b) { return !b.classList.contains('cancel') && !b.classList.contains('destructive'); });
        if (def.length === 1) { e.preventDefault(); def[0].click(); }
      }
    });
    if (q.get('onboarding') === '1') App.showOnboarding();
    if (window.parent !== window) window.addEventListener('message', function (e) { if (e.data && e.data.cenzioNav) applyNav(e.data.cenzioNav); });
    updateStatusBar();
    // titles are measured for the back label: measure again once the display font is in
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { allPages().forEach(fitNav); });
  };

  window.App = App;
  window.UI = UI;
})();
