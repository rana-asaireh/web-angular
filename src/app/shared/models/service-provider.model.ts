export interface ServiceProvider {
	_id: string;
	name: string;
	required_fields: any;
	service_provider_group: string;
	created_at?: Date;
	updated_at?: Date;
	enabled?: boolean;
}

export interface SmsSettings {
	sms_enabled: boolean;
	sms_service_id: string;
	sms_service_config: { [key in string]: string };
}

export interface ActiveService extends ServiceProvider {
	__v: number;
	enabled: boolean;
	required_fields: any;
}
