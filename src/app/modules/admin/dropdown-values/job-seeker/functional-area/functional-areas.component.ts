import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { FunctionalAreasService } from './functional-areas.service';
import { PAGINATION_INITIALS } from '../../../../../shared/constants';
import { FunctionalAreasList } from 'src/app/shared/models/functional-areas.model';

@Component({
	selector: 'hyr-functional-areas',
	templateUrl: './functional-areas.component.html',
	styleUrls: ['./functional-areas.component.scss'],
})
export class FunctionalAreasComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	functionalAreasList: FunctionalAreasList | null = null;
	searchQuery: any = {
		name: '',
	};
	constructor(private functionalAreasService: FunctionalAreasService) {}

	ngOnInit(): void {
		this.loading = true;
		this.functionalAreasService.getFunctionalAreasList({ page: 1 }).subscribe(
			(res: FunctionalAreasList) => {
				this.loading = false;
				this.functionalAreasList = res;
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
		this.functionalAreasService.getFunctionalAreasList({ name: query }).subscribe((res: FunctionalAreasList) => {
			this.setPagination(1, res.totalDocs, res.limit);
			this.functionalAreasList = res;
			this.loading = false;
		});
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.functionalAreasService
			.getFunctionalAreasList({ page: event, name: this.searchQuery.name })
			.subscribe((res: FunctionalAreasList) => {
				this.functionalAreasList = res;
				this.loading = false;
			});
	}
}
