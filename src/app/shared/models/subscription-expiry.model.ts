export interface SubscriptionAccountManager {
	name?: string;
	phone?: string;
	email?: string;
}

export interface SubscriptionExpiry {
	enable_expired_system: boolean;
	notification_enabled: boolean;
	roles: string[];
	start_date: string;
	end_date: string;
	account_manager: SubscriptionAccountManager;
}
