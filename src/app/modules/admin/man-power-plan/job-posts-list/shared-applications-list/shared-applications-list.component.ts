import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FilterAccordionSection } from '@shared/models/filterAccordionSection.model';
import { TalentAcquisitionService } from '../../../talent-acquisition/services/talent-acquisition.service';

@Component({
	selector: 'hyr-shared-applications-list',
	templateUrl: './shared-applications-list.component.html',
	styleUrls: ['./shared-applications-list.component.scss'],
})
export class SharedApplicationsListComponent implements OnInit {
	@Output() filterChanged: EventEmitter<any> = new EventEmitter();
	filterSections: FilterAccordionSection[] = [];
	searchTerm = '';
	sharedApplicationsList: any;
	constructor(private talentAcquisitionService: TalentAcquisitionService) {}

	ngOnInit(): void {
		this.loadSharedApplications();
	}

	filterFormSubmitted(formGroupValue: any): void {
		this.filterChanged.emit(formGroupValue);
	}

	loadSharedApplications(): void {
		this.talentAcquisitionService.getSharedApplications().subscribe(response => {
			this.sharedApplicationsList = response.docs;
		});
	}
}
