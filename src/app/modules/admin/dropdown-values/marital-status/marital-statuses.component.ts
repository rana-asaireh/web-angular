import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	PAGINATION_INITIALS,
} from 'src/app/shared/constants';
import { MaritalStatusesList } from 'src/app/shared/models/marital.model';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { MaritalStatusesService } from './marital-statuses.service';

@Component({
	selector: 'hyr-marital-statuses',
	templateUrl: './marital-statuses.component.html',
	styleUrls: ['./marital-statuses.component.scss'],
})
export class MaritalStatusesComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	maritalStatusesList: MaritalStatusesList | null = null;
	searchQuery: any = {
		name: '',
		status: '',
	};
	type: string = '';
	constructor(private maritalStatusesService: MaritalStatusesService, private route: Router) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadMaritalStatus();
	}

	loadMaritalStatus() {
		this.loading = true;
		this.maritalStatusesService
			.getMaritalStatusesList(
				{
					page: this.pagination.page,
					name: this.searchQuery.name,
					status: this.searchQuery.status,
				},
				this.type,
			)
			.subscribe(
				(res: MaritalStatusesList) => {
					this.loading = false;
					this.maritalStatusesList = res;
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
		this.loadMaritalStatus();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.loadMaritalStatus();
	}
}
