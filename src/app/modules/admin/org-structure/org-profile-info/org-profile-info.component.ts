import { Component, EventEmitter, Input, Output } from '@angular/core';
import { LANGUAGE } from '@shared/constants/website-settings';
import { OrgStructure } from '@shared/models/org-structure';

@Component({
	selector: 'hyr-org-profile-info',
	templateUrl: './org-profile-info.component.html',
	styleUrls: ['./org-profile-info.component.scss'],
})
export class OrgProfileInfoComponent {
	@Input() orgItem: OrgStructure | null | undefined;
	@Input() steps?: { name: string }[];
	@Input() highlightedStep = -1;
	@Input() clickable = false;
	@Input() clickableUpToIndex = -1;
	@Input() showProfile = true;
	@Input() language = LANGUAGE.EN;
	@Output() stepSelected = new EventEmitter();

	genarateStepperorgStructureLevelsData(): { levelName: string }[] {
		return this.steps ? this.steps.map(({ name }) => ({ levelName: name })) : [];
	}
}
