import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { FilterOptions, Sector, SectorsList } from '../../../../shared/models/sectors.model';
import { SectorsService } from './sectors.service';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	PAGINATION_INITIALS,
} from '../../../../shared/constants';
import { Router } from '@angular/router';
import { DropdownValuesCreatePopupService } from '../create-popup/create-popup.service';

@Component({
	selector: 'hyr-sectors',
	templateUrl: './sectors.component.html',
	styleUrls: ['./sectors.component.scss'],
})
export class SectorsComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	sectorsList: SectorsList | null = null;
	searchQuery: any = {
		name: '',
		status: '',
	};
	type: string = DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER;
	constructor(
		private sectorsService: SectorsService,
		private route: Router,
		private dropdownValuesCreatePopupService: DropdownValuesCreatePopupService,
	) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadSectors();
		this.createNew();
	}

	loadSectors(): void {
		this.loading = true;
		this.sectorsService
			.getSectorsList(
				{ page: this.pagination.page, name: this.searchQuery.name, status: this.searchQuery.status },
				this.type,
			)
			.subscribe(
				(res: SectorsList) => {
					this.loading = false;
					this.sectorsList = res;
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

	createNew() {
		this.dropdownValuesCreatePopupService.open('Add New Sector', ['name', 'country', 'icon'], result => {
			console.log('result', result);
		});
	}

	onDelete(id: string): void {
		console.log('delete: ' + id);
	}
	onEdit(id: string): void {}

	submitSearch({ query, filter }: any): void {
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
		this.loadSectors();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadSectors();
	}
}
