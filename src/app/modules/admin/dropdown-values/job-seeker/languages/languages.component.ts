import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { LanguagesList } from 'src/app/shared/models/languages.model';
import { PAGINATION_INITIALS } from '../../../../../shared/constants';
import { LanguagesService } from './languages.service';

@Component({
	selector: 'hyr-languages',
	templateUrl: './languages.component.html',
	styleUrls: ['./languages.component.scss'],
})
export class LanguagesComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	languagesList: LanguagesList | null = null;
	searchQuery = '';
	constructor(private languagesService: LanguagesService) {}

	ngOnInit(): void {
		this.loadLanguages();
	}

	loadLanguages(): void {
		this.loading = true;
		this.languagesService.getLanguagesList({ page: this.pagination.page, name: this.searchQuery }).subscribe(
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

	submitSearch({ query }: any): void {
		this.searchQuery = query;
		this.pagination.page = 1;
		this.loadLanguages();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadLanguages();
	}
}
