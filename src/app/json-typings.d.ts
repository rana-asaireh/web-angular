declare module '*.json' {
	const value: any;
	export default value;
}
declare let grecaptcha: any;
declare let turnstile: any;
declare let FB: any;
interface Window {
	onloadTurnstileCallback: () => void;
}
