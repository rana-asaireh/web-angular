import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DashboardService } from '../../../../modules/admin/dashboard/service/dashboard.service';
import { Pagination } from '@shared/models/pagination.model';
import { getPaginationInitials } from '@shared/constants';
import { AnalyticsDetailsModel } from '@shared/models/analytics-details.model';

@Component({
	selector: 'hyr-analytics-details-modal',
	templateUrl: './analytics-details-modal.component.html',
	styleUrls: ['./analytics-details-modal.component.scss'],
})
export class AnalyticsDetailsModalComponent implements OnInit {
	@Input() id = '';
	@Input() api = '';
	@Input() searchQuery = '';
	@Output() showMoreClicked = new EventEmitter();
	details!: AnalyticsDetailsModel;
	pagination: Pagination = getPaginationInitials();

	constructor(public activeModal: NgbActiveModal, private dashboardService: DashboardService) {}

	ngOnInit(): void {
		this.getAnalyticsDetails();
	}

	getAnalyticsDetails(): void {
		this.dashboardService[this.api](this.id, this.searchQuery, this.pagination.page).subscribe(
			(data: AnalyticsDetailsModel) => {
				this.details = data;
				this.setPagination(data.page || 1, data.totalDocs, data.limit);
			},
		);
	}

	navigateToJobDetails(jobPostId: string): void {
		window.open('admin/man-power-plan/details;jobPostId=' + jobPostId);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.getAnalyticsDetails();
	}
}
