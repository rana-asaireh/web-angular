import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { FilterOptions, Gender, GendersList } from '../../../../../shared/models/genders.model';
import { GendersService } from './genders.service';
import { PAGINATION_INITIALS } from '../../../../../shared/constants';

@Component({
	selector: 'hyr-genders',
	templateUrl: './genders.component.html',
	styleUrls: ['./genders.component.scss'],
})
export class GendersComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	gendersList: GendersList | null = null;
	searchQuery: any = {
		name: '',
	};
	constructor(private gendersService: GendersService) {}

	ngOnInit(): void {
		this.loading = true;
		this.gendersService.getGendersList({ page: 1 }).subscribe(
			(res: GendersList) => {
				this.loading = false;
				this.gendersList = res;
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
		this.gendersService.getGendersList({ name: query }).subscribe((res: GendersList) => {
			this.setPagination(1, res.totalDocs, res.limit);
			this.gendersList = res;
			this.loading = false;
		});
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.gendersService
			.getGendersList({ page: event, name: this.searchQuery.name })
			.subscribe((res: GendersList) => {
				this.gendersList = res;
				this.loading = false;
			});
	}
}
