export interface MicrosoftTokenResponse {
	access_token: string;
	refresh_token: string;
}

export const MICROSOFT_ACTIONS = {
	LOGIN: 'LOGIN',
	LOGOUT: 'LOGOUT',
};
