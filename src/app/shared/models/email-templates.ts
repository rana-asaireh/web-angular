export interface EmailTemplate {
	email_variables: string[];
	_id: string;
	name: string;
	lang?: string;
	subject: string;
	content: string;
	createdAt?: Date;
	updatedAt?: Date;
}
