import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { FilterOptions, ExperienceLevelsList } from '../../../../../shared/models/experience-levels.model';
import { ExperienceLevelsService } from './experience-levels.service';
import { PAGINATION_INITIALS } from '../../../../../shared/constants';
import { DndDropEvent, DropEffect } from 'ngx-drag-drop';

@Component({
	selector: 'hyr-experience-levels',
	templateUrl: './experience-levels.component.html',
	styleUrls: ['./experience-levels.component.scss'],
})
export class ExperienceLevelsComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	experienceLevelsList: ExperienceLevelsList | null = null;
	searchQuery: any = {
		name: '',
	};
	constructor(private experienceLevelsService: ExperienceLevelsService) {}

	ngOnInit(): void {
		this.loading = true;
		this.experienceLevelsService.getExperienceLevelsList({ page: 1 }).subscribe(
			(res: ExperienceLevelsList) => {
				this.loading = false;
				this.experienceLevelsList = res;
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
		this.experienceLevelsService.getExperienceLevelsList({ name: query }).subscribe((res: ExperienceLevelsList) => {
			this.setPagination(1, res.totalDocs, res.limit);
			this.experienceLevelsList = res;
			this.loading = false;
		});
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.experienceLevelsService
			.getExperienceLevelsList({ page: event, name: this.searchQuery.name })
			.subscribe((res: ExperienceLevelsList) => {
				this.experienceLevelsList = res;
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
