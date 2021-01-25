import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { FilterOptions, Gender, GendersList } from '../../../../shared/models/genders.model';
import { GendersService } from './genders.service';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	PAGINATION_INITIALS,
} from '../../../../shared/constants';
import { Router } from '@angular/router';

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
		status: '',
	};
	type: string = '';

	constructor(private gendersService: GendersService, private route: Router) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadGender();
	}

	loadGender() {
		this.loading = true;
		this.gendersService
			.getGendersList(
				{
					page: this.pagination.page,
					name: this.searchQuery.name,
					status: this.searchQuery.status,
				},
				this.type,
			)
			.subscribe(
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

	submitSearch({ query, filter }: any): void {
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
		this.pagination.page = 1;
		this.loadGender();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadGender();
	}
}
