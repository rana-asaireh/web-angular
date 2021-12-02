export interface ServiceProvider {
	_id: string;
	name: string;
	fields: string[];
	service_provider_group: string;
	createdAt?: Date;
	updatedAt?: Date;
}

export interface SmsSettings {
	sms_enabled: boolean;
	sms_api_service: string;
	sms_api_information: any;
}

export interface ActiveService extends ServiceProvider {
	__v: number;
	enabled: boolean;
	required_fields: any;
}
