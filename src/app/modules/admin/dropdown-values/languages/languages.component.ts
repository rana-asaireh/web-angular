import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { LanguagesList } from 'src/app/shared/models/languages.model';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	PAGINATION_INITIALS,
} from '../../../../shared/constants';
import { LanguagesService } from './languages.service';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-languages',
	templateUrl: './languages.component.html',
	styleUrls: ['./languages.component.scss'],
})
export class LanguagesComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	languagesList: LanguagesList | null = null;
	searchQuery: any = {
		name: '',
		status: '',
	};
	type: any;
	constructor(private languagesService: LanguagesService, private route: Router) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadLanguages();
	}

	loadLanguages(): void {
		this.loading = true;
		this.languagesService
			.getLanguagesList(
				{
					page: this.pagination.page,
					name: this.searchQuery.name,
					status: this.searchQuery.status,
				},
				this.type,
			)
			.subscribe(
				(res: LanguagesList) => {
					this.loading = false;
					this.languagesList = res;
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
		this.loadLanguages();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadLanguages();
	}
}
