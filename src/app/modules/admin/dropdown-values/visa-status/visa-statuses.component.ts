import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { VisaStatusesList } from 'src/app/shared/models/visa-status.model';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	PAGINATION_INITIALS,
} from '../../../../shared/constants';
import { VisaStatusesService } from './visa-statuses.service';

@Component({
	selector: 'hyr-visa-statuses',
	templateUrl: './visa-statuses.component.html',
	styleUrls: ['./visa-statuses.component.scss'],
})
export class VisaStatusesComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	visaStatusesList: VisaStatusesList | null = null;
	searchQuery: any = {
		name: '',
		status: '',
	};
	type: string = '';
	constructor(private visaStatusesService: VisaStatusesService, private route: Router) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadVisaStatus();
	}
	loadVisaStatus() {
		this.loading = true;
		this.visaStatusesService
			.getVisaStatusesList(
				{
					page: this.pagination.page,
					name: this.searchQuery.name,
					status: this.searchQuery.status,
				},
				this.type,
			)
			.subscribe(
				(res: VisaStatusesList) => {
					this.loading = false;
					this.visaStatusesList = res;
					this.setPagination(res.page, res.totalDocs, res.limit);
				},
				() => {
					this.loading = false;
				},
				() => {
					this.loading = false;
				},
			);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		} else {
			this.pagination = PAGINATION_INITIALS;
		}
	}

	onDelete(id: string): void {
		console.log('delete: ' + id);
	}
	onEdit(id: string): void {
		console.log('edit: ' + id);
	}

	submitSearch({ query, filter }: any): void {
		this.loading = true;
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
		this.pagination.page = 1;
		this.loadVisaStatus();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.loadVisaStatus();
	}
}
