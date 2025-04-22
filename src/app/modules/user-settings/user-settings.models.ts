export interface UserSettingsTabItem {
	id: string;
	label: string;
	route: string;
	showCondition: boolean;
}

export interface Session {
	_id: string;
	ip: string;
	country: string;
	status: 'active' | 'expired';
	is_current: boolean;
	created_at: string;
}
