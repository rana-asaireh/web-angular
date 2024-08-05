export interface VerifyMfaData {
	user_id: string;
	formGroup: { multi_factor_authentication_code: string };
	token?: string;
}
