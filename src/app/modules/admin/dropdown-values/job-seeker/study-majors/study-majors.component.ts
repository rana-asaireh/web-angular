import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { StudyMajorsService } from './study-majors.service';
import { PAGINATION_INITIALS } from '../../../../../shared/constants';
import { StudyMajorsList } from 'src/app/shared/models/study-majors.model';

@Component({
	selector: 'hyr-study-majors',
	templateUrl: './study-majors.component.html',
	styleUrls: ['./study-majors.component.scss'],
})
export class StudyMajorsComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	studyMajorsList: StudyMajorsList | null = null;
	searchQuery: any = {
		name: '',
	};
	constructor(private studyMajorsService: StudyMajorsService) {}

	ngOnInit(): void {
		this.loading = true;
		this.studyMajorsService.getStudyMajorsList({ page: 1 }).subscribe(
			(res: StudyMajorsList) => {
				this.loading = false;
				this.studyMajorsList = res;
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
		this.studyMajorsService.getStudyMajorsList({ name: query }).subscribe((res: StudyMajorsList) => {
			this.setPagination(1, res.totalDocs, res.limit);
			this.studyMajorsList = res;
			this.loading = false;
		});
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.studyMajorsService
			.getStudyMajorsList({ page: event, name: this.searchQuery.name })
			.subscribe((res: StudyMajorsList) => {
				this.studyMajorsList = res;
				this.loading = false;
			});
	}
}
