import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { FilterOptions, EducationLevelsList } from '../../../../shared/models/education-levels.model';
import { EducationLevelsService } from './education-levels.service';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	PAGINATION_INITIALS,
} from '../../../../shared/constants';
import { DndDropEvent, DropEffect } from 'ngx-drag-drop';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-education-levels',
	templateUrl: './education-levels.component.html',
	styleUrls: ['./education-levels.component.scss'],
})
export class EducationLevelsComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	educationLevelsList: EducationLevelsList | null = null;
	searchQuery: any = {
		name: '',
		status: '',
	};
	type: any;
	constructor(private educationLevelsService: EducationLevelsService, private route: Router) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadEducationLevel();
	}

	loadEducationLevel(): void {
		this.loading = true;
		this.educationLevelsService
			.getEducationLevelsList(
				{ page: this.pagination.page, name: this.searchQuery.name, status: this.searchQuery.status },
				this.type,
			)
			.subscribe(
				(res: EducationLevelsList) => {
					this.loading = false;
					this.educationLevelsList = res;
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

	submitSearch($event: { query: any; filter: FilterOptions }): void {
		this.searchQuery.query = $event.query;
		this.searchQuery.status = $event.filter;
		this.loading = true;
		this.pagination.page = 1;
		this.loadEducationLevel();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadEducationLevel();
	}

	onDragged(item: any, list: any[], effect: DropEffect): void {
		if (effect === 'move') {
			const index = list.indexOf(item);
			list.splice(index, 1);
		}
	}

	onDrop(event: DndDropEvent, list?: any[]): void {
		if (list && (event.dropEffect === 'copy' || event.dropEffect === 'move')) {
			let index = event.index;

			if (typeof index === 'undefined') {
				index = list.length;
			}

			list.splice(index, 0, event.data);
		}
	}
}
