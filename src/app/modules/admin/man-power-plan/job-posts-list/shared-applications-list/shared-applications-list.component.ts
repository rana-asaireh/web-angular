import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FilterAccordionSection } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { SharedApplicationsList } from '@shared/models/shared-application.model';
import { TalentAcquisitionService } from '../../../talent-acquisition/services/talent-acquisition.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { EvaluationFormLayoutService } from '../../../evaluation-form/evaluation-form-layout-list/evaluation-form-layout.service';
import { getPaginationInitials } from '@shared/constants/general';
import { yearMonthDay } from '@shared/utilities/dates';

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
	evaluationFormLayoutContent = '';
	params = { page: 1, status: 2 };

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
	) {}

	ngOnInit(): void {
		this.loadSharedApplications(this.params);
		this.getActiveLayout();
	}

	getActiveLayout(): void {
		this.evaluationFormLayoutService.getActiveLayout().subscribe(layout => {
			this.evaluationFormLayoutContent = layout ? layout.content : '';
		});
	}

	filterFormSubmitted(formGroupValue: any): void {
		this.filterChanged.emit(formGroupValue);
	}

	loadSharedApplications(params: object): void {
		this.talentAcquisitionService.getSharedApplications(params).subscribe(response => {
			this.sharedApplicationsList = response;
			this.setPagination(response.page, response.totalDocs, response.limit);
		});
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		scrollTo();
		this.params.page = this.pagination.page;
		this.loadSharedApplications(this.params);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}
	changeQuery(event: any): void {
		/* This if statement is used to make sure that status is deleted from
			the query parameters since it has a validation on the backend side to have values
			from 0 to 4 and clearing the value without removing it from the parameters
			will send undefined to the backend side which will cause validation error
		*/
		if (!event?.event?.id && !event.event.date) {
			delete this.params[event.input.key];
		} else {
			this.params = { ...this.params, [event.input.key]: event?.event?.id || yearMonthDay(event?.event?.date) };
		}
		this.loadSharedApplications(this.params);
	}

	reset(): void {
		this.params = { page: 1, status: 2 };
		this.loadSharedApplications(this.params);
	}
}
