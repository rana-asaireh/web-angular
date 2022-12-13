import { Component, EventEmitter, Input, Output } from '@angular/core';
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
	@Output() stepSelected = new EventEmitter();
	showLogo = true;

	constructor() {}
}
