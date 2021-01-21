import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { FilterOptions, EducationLevelsList } from '../../../../../shared/models/education-levels.model';
import { EducationLevelsService } from './education-levels.service';
import { PAGINATION_INITIALS } from '../../../../../shared/constants';
import { DndDropEvent, DropEffect } from 'ngx-drag-drop';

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
	};
	constructor(private educationLevelsService: EducationLevelsService) {}

	ngOnInit(): void {
		this.loading = true;
		this.educationLevelsService.getEducationLevelsList({ page: 1 }).subscribe(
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

	submitSearch({ query }: any): void {
		this.loading = true;
		this.searchQuery.name = query;
		this.educationLevelsService.getEducationLevelsList({ name: query }).subscribe((res: EducationLevelsList) => {
			this.setPagination(1, res.totalDocs, res.limit);
			this.educationLevelsList = res;
			this.loading = false;
		});
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.educationLevelsService
			.getEducationLevelsList({ page: event, name: this.searchQuery.name })
			.subscribe((res: EducationLevelsList) => {
				this.educationLevelsList = res;
				this.loading = false;
			});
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
