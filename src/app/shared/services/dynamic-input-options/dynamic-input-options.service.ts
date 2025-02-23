import { Injectable } from '@angular/core';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';
import { map, Observable } from 'rxjs';
import { CurrentUserService } from '../current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class DynamicInputOptionsService {
	currentLanguage = '';

	constructor(private stageTemplateService: StagesBuilderService, private currentUserService: CurrentUserService) {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	loadStageTemplates({ term }: { term: string }): Observable<any> {
		return this.stageTemplateService.getTemplates({ query: term });
	}

	loadStageTemplateById({ id }: { id: string }): Observable<any> {
		return this.stageTemplateService.getTemplateById(id).pipe(
			map(template => {
				template.name = template.translations?.[this.currentLanguage]?.name || template.name;
				return template;
			}),
		);
	}
}
