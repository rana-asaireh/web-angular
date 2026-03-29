import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import {
	AIJobDescription,
	AIJobDescriptionRequest,
	AIJobDescriptionResponse,
	TranslatedJobDescription,
} from '@shared/models/ai-job-description.model';

@Injectable({
	providedIn: 'root',
})
export class AILLMService {
	constructor(private http: HttpClient, private translateService: TranslateService) {}

	generateAiJobDescription(body: AIJobDescriptionRequest): Observable<AIJobDescriptionResponse> {
		return this.http.post<AIJobDescriptionResponse>(apiPaths.integrations.aiLLM.generateJobDescription, body);
	}

	translateJobDescription({ job_description }: { job_description: string }): Observable<TranslatedJobDescription[]> {
		return this.http.post<TranslatedJobDescription[]>(apiPaths.integrations.aiLLM.translateJobDescription, {
			job_description,
		});
	}

	parseAiJobDescription({ overview, qualifications, responsibilities }: AIJobDescription): string {
		let content = `<p>${overview || ''}</p>`;
		if (responsibilities?.length) {
			content += `<h3>${this.translateService.instant('man_power_plan.responsibilities')}</h3>
						<ul>
						${responsibilities.map((responsibility: string) => `<li>${responsibility}</li>`).join('')}
						</ul>`;
		}
		if (qualifications?.length) {
			content += `<h3>${this.translateService.instant('man_power_plan.qualifications')}</h3>
						<ul>
						${qualifications.map((requirement: string) => `<li>${requirement}</li>`).join('')}
						</ul>`;
		}

		return content;
	}
}
