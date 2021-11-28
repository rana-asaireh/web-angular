export interface ServiceProvider {
	_id: string;
	name: string;
	fields: string[];
	service_provider_group: string;
	createdAt?: Date;
	updatedAt?: Date;
}
