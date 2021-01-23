import { Component, OnInit } from '@angular/core';
import { MaritalStatusesList } from 'src/app/shared/models/marital.model';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { PAGINATION_INITIALS } from '../../../../../shared/constants';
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
	};
	constructor(private maritalStatusesService: MaritalStatusesService) {}

	ngOnInit(): void {
		this.loading = true;
		this.maritalStatusesService.getMaritalStatusesList({ page: 1 }).subscribe(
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

	submitSearch({ query }: any): void {
		this.loading = true;
		this.searchQuery.name = query;
		this.maritalStatusesService.getMaritalStatusesList({ name: query }).subscribe((res: MaritalStatusesList) => {
			this.setPagination(1, res.totalDocs, res.limit);
			this.maritalStatusesList = res;
			this.loading = false;
		});
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.maritalStatusesService
			.getMaritalStatusesList({ page: event, name: this.searchQuery.name })
			.subscribe((res: MaritalStatusesList) => {
				this.maritalStatusesList = res;
				this.loading = false;
			});
	}
}
