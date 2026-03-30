import { Component, Input, OnInit } from '@angular/core';
import { OrgStructure, OrgStructureUnit } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

// @ts-ignore
@Component({
	selector: 'hyr-org-structure-details',
	templateUrl: './org-structure-details.component.html',
})
export class OrgStructureDetailsComponent implements OnInit {
	@Input() orgStructure?: OrgStructure;
	@Input() orgStructureUnits: OrgStructureUnit[] = [];
	stepperOrgStructureLevelsData: { levelName: string; unitName: string }[] = [];

	constructor(private currentUserService: CurrentUserService) {}
	ngOnInit(): void {
		this.fillOrgStructureLevels();
	}

	fillOrgStructureLevels(): void {
		const orgStructureUnits: { levelName: string; unitName: string }[] = [];
		const currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.orgStructureUnits.forEach(unit => {
			const translatedUnitName = unit.translations?.[currentLang].name || unit.name;
			orgStructureUnits.push({ levelName: unit.level?.name, unitName: translatedUnitName });
		});
		this.stepperOrgStructureLevelsData = [...orgStructureUnits];
	}
}
