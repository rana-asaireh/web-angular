export interface Variables {
	log_url: string;
	content: string;
}

export interface EmailTemplate {
	variables: Variables[];
	_id: string;
	name: string;
	lang?: string;
	subject: string;
	content: string;
	createdAt?: Date;
	updatedAt?: Date;
}
