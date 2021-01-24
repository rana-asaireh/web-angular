import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { SkillsList } from 'src/app/shared/models/skills.model';
import { PAGINATION_INITIALS } from '../../../../../shared/constants';
import { SkillsService } from './skills.service';

@Component({
	selector: 'hyr-skills',
	templateUrl: './skills.component.html',
	styleUrls: ['./skills.component.scss'],
})
export class SkillsComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	skillsList: SkillsList | null = null;
	searchQuery: any = {
		name: '',
	};
	constructor(private skillsService: SkillsService) {}

	ngOnInit(): void {
		this.loading = true;
		this.skillsService.getSkillsList({ page: 1 }).subscribe(
			(res: SkillsList) => {
				this.loading = false;
				this.skillsList = res;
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
		this.skillsService.getSkillsList({ name: query }).subscribe((res: SkillsList) => {
			this.setPagination(1, res.totalDocs, res.limit);
			this.skillsList = res;
			this.loading = false;
		});
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.skillsService
			.getSkillsList({ page: event, name: this.searchQuery.name })
			.subscribe((res: SkillsList) => {
				this.skillsList = res;
				this.loading = false;
			});
	}
}
