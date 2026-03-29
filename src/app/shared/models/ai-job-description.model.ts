export interface AIJobDescriptionRequest {
	job_type?: string;
	country?: string;
	sector?: string;
	functional_area?: string;
	lang?: string;
	years_of_experience_from?: number;
	years_of_experience_to?: number;
	title?: string;
}

export interface AIJobDescriptionResponse {
	job_description: AIJobDescription;
	position: {
		overview: string;
		skills: string[];
		educations: string[];
		certificates: string[];
		similar_positions: {
			position_title: string;
			relevance_percentage: string;
		}[];
	};
	job_summary: string;
	llm_general_fields: {
		api_time: number;
		input_tokens: number;
		output_tokens: number;
		model_name: string;
	};
}

export interface AIJobDescription {
	overview: string;
	qualifications: string[];
	responsibilities: string[];
}

export interface TranslatedJobDescription {
	language: string;
	translation: {
		job_description: string;
	};
}
