import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { getPaginationInitials } from '@shared/constants';
import { FilterAccordionSection } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { SharedApplicationsList } from '@shared/models/shared-application.model';
import { TalentAcquisitionService } from '../../../talent-acquisition/services/talent-acquisition.service';
import { scrollTo } from '@shared/utilities/scroll-to';

@Component({
	selector: 'hyr-shared-applications-list',
	templateUrl: './shared-applications-list.component.html',
	styleUrls: ['./shared-applications-list.component.scss'],
})
export class SharedApplicationsListComponent implements OnInit {
	@Output() filterChanged: EventEmitter<any> = new EventEmitter();
	filterSections: FilterAccordionSection[] = [];
	searchTerm = '';
	sharedApplicationsList: SharedApplicationsList | null = null;
	pagination: Pagination = getPaginationInitials();
	constructor(private talentAcquisitionService: TalentAcquisitionService) {}

	ngOnInit(): void {
		this.loadSharedApplications();
	}

	filterFormSubmitted(formGroupValue: any): void {
		this.filterChanged.emit(formGroupValue);
	}

	loadSharedApplications(): void {
		this.talentAcquisitionService
			.getSharedApplications({
				page: this.pagination.page,
			})
			.subscribe(response => {
				this.sharedApplicationsList = response;
				this.setPagination(response.page, response.totalDocs, response.limit);
			});
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		scrollTo();
		this.loadSharedApplications();
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}
}
