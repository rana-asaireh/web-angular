import { Component, Input, OnInit } from '@angular/core';
import { CheckListItem } from '@shared/models/stages.model';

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

	constructor() {}

	ngOnInit(): void {
		this.projectLocations =
			this.checklistItem.selectedProjectLocations?.map(location => location.value).join(', ') || '';
		this.candidateNationalities =
			this.checklistItem.selectedCandidateNationalities?.map(nationality => nationality.value).join(', ') || '';
		this.countriesOfResidence =
			this.checklistItem.selectedCountryOfResidence?.map(country => country.value).join(', ') || '';
	}
}
