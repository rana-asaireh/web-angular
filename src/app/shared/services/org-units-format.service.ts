import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { OrgStructureUnit } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Unit } from '@shared/models/org-structure';

@Injectable({
	providedIn: 'root',
})
export class OrgUnitsFormatService {
	constructor(private translateService: TranslateService, private currentUserService: CurrentUserService) {}

	formatUnits(units: OrgStructureUnit[] | Unit[]): string[] {
		const currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();

		return units?.map((unit, index, unitsArr) =>
			(
				(unit.translations && unit.translations?.[currentLang] && unit.translations?.[currentLang].name) ||
				unit.name
			)
				?.trim()
				.concat(unitsArr.length === index + 1 ? '' : this.translateService.instant('others.comma_v4')),
		);
	}
}
