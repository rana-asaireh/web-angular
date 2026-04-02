import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import {
	AIJobDescription,
	AIJobDescriptionRequest,
	AIJobDescriptionResponse,
	AIJobRequirements,
	TranslatedJobDescription,
} from '@shared/models/ai-job-description.model';

@Injectable({
	providedIn: 'root',
})
export class AILLMService {
	constructor(private http: HttpClient) {}

	generateAiJobDescription(body: AIJobDescriptionRequest): Observable<AIJobDescriptionResponse> {
		return this.http.post<AIJobDescriptionResponse>(apiPaths.integrations.aiLLM.generateJobDescription, body);
	}

	translateJobDescription(data: AIJobDescriptionResponse): Observable<TranslatedJobDescription[]> {
		return this.http.post<TranslatedJobDescription[]>(apiPaths.integrations.aiLLM.translateJobDescription, data);
	}

	parseAiJobDescription({
		jobDescription,
		translations,
	}: {
		jobDescription: AIJobDescription;
		translations: { [key: string]: string };
	}): string {
		const { overview, responsibilities, qualifications } = jobDescription;
		let content = `<p>${overview || ''}</p>`;
		if (responsibilities?.length) {
			content += `<h3>${translations['man_power_plan.responsibilities'] || 'Responsibilities'}</h3>
						<ul>
						${responsibilities.map((responsibility: string) => `<li>${responsibility}</li>`).join('')}
						</ul>`;
		}
		if (qualifications?.length) {
			content += `<h3>${translations['man_power_plan.qualifications'] || 'Qualifications'}</h3>
						<ul>
						${qualifications.map((requirement: string) => `<li>${requirement}</li>`).join('')}
						</ul>`;
		}

		return content;
	}

	parseAiJobRequirements({
		jobRequirements,
		translations,
	}: {
		jobRequirements: AIJobRequirements;
		translations: { [key: string]: string };
	}): string {
		const { overview, skills, educations, certificates } = jobRequirements;
		let content = `<p>${overview || ''}</p>`;
		if (skills?.length) {
			content += `<h3>${translations['man_power_plan.skills'] || 'Skills'}</h3>
						<ul>
						${skills.map((skill: string) => `<li>${skill}</li>`).join('')}
						</ul>`;
		}

		if (educations?.length) {
			content += `<h3>${translations['man_power_plan.educations'] || 'Education'}</h3>
						<ul>
						${educations.map((education: string) => `<li>${education}</li>`).join('')}
						</ul>`;
		}

		if (certificates?.length) {
			content += `<h3>${translations['man_power_plan.certificates'] || 'Certificates'}</h3>
						<ul>
						${certificates.map((certificate: string) => `<li>${certificate}</li>`).join('')}
						</ul>`;
		}

		return content;
	}
}
