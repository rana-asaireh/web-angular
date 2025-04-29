import { Injectable } from '@angular/core';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';
import { map, Observable } from 'rxjs';
import { CurrentUserService } from '../current-user/current-user.service';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { StageTemplate, StageTemplateList } from '@shared/models/stages.model';

@Injectable({
	providedIn: 'root',
})
export class DynamicInputOptionsService {
	currentLanguage = '';

	constructor(
		private stageTemplateService: StagesBuilderService,
		private currentUserService: CurrentUserService,
		private getFieldTranslationsPipe: getFieldTranslationPipe,
	) {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	loadStageTemplates({ term }: { term: string }): Observable<StageTemplateList> {
		return this.stageTemplateService.getTemplates({ query: term });
	}

	loadStageTemplateById({ id }: { id: string }): Observable<StageTemplate> {
		return this.stageTemplateService.getTemplateById(id).pipe(
			map(template => {
				template.name = this.getFieldTranslationsPipe.transform(template);
				return template;
			}),
		);
	}
}
