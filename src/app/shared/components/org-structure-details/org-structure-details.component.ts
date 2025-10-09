import { Component, Input, OnInit } from '@angular/core';
import { OrgStructure, OrgStructureUnit } from '@shared/models/job-post.model';

// @ts-ignore
@Component({
	selector: 'hyr-org-structure-details',
	templateUrl: './org-structure-details.component.html',
})
export class OrgStructureDetailsComponent implements OnInit {
	@Input() orgStructure?: OrgStructure;
	@Input() orgStructureUnits: OrgStructureUnit[] = [];
	stepperOrgStructureLevelsData: { levelName: string; unitName: string }[] = [];

	ngOnInit(): void {
		this.fillOrgStructureLevels();
	}

	fillOrgStructureLevels(): void {
		const orgStructureUnits: { levelName: string; unitName: string }[] = [];
		this.orgStructureUnits.forEach(({ name, level }) =>
			orgStructureUnits.push({ levelName: level?.plain_name || level.name, unitName: name }),
		);
		this.stepperOrgStructureLevelsData = [...orgStructureUnits];
	}
}
