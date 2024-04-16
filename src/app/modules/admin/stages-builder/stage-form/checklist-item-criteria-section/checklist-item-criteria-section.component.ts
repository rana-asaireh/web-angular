import { Component, Input, OnInit } from '@angular/core';
import { CheckListItem } from '@shared/models/stages.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { HIDDEN_FIELDS } from '@shared/constants/general';
import { IS_EXPORTABLE_ALLOW_LIST } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-checklist-item-criteria-section',
	templateUrl: './checklist-item-criteria-section.component.html',
	styleUrls: ['./checklist-item-criteria-section.component.scss'],
})
export class ChecklistItemCriteriaSectionComponent implements OnInit {
	@Input() checklistItem!: CheckListItem;
	public sectionCollapsed = true;
	projectLocations = '';
	candidateNationalities = '';
	countriesOfResidence = '';
	HIDDEN_FIELDS = HIDDEN_FIELDS;
	IS_EXPORTABLE_ALLOW_LIST = IS_EXPORTABLE_ALLOW_LIST;

	constructor(public websiteSettingsService: WebsiteSettingsService) {}

	ngOnInit(): void {
		this.projectLocations =
			this.checklistItem.selectedProjectLocations?.map(location => location.value).join(', ') || '';
		this.candidateNationalities =
			this.checklistItem.selectedCandidateNationalities?.map(nationality => nationality.value).join(', ') || '';
		this.countriesOfResidence =
			this.checklistItem.selectedCountryOfResidence?.map(country => country.value).join(', ') || '';
	}
}
