import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { VisaStatusesList } from 'src/app/shared/models/visa-status.model';
import { PAGINATION_INITIALS } from '../../../../../shared/constants';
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
	};
	constructor(private visaStatusesService: VisaStatusesService) {}

	ngOnInit(): void {
		this.loading = true;
		this.visaStatusesService.getVisaStatusesList({ page: 1 }).subscribe(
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

	submitSearch({ query }: any): void {
		this.loading = true;
		this.searchQuery.name = query;
		this.visaStatusesService.getVisaStatusesList({ name: query }).subscribe((res: VisaStatusesList) => {
			this.setPagination(1, res.totalDocs, res.limit);
			this.visaStatusesList = res;
			this.loading = false;
		});
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.visaStatusesService
			.getVisaStatusesList({ page: event, name: this.searchQuery.name })
			.subscribe((res: VisaStatusesList) => {
				this.visaStatusesList = res;
				this.loading = false;
			});
	}
}
