import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { StudyMajorsList } from 'src/app/shared/models/study-majors.model';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	PAGINATION_INITIALS,
	TOAST_DEFAULT_DELAY,
} from '../../../../shared/constants';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { StudyMajorsService } from './study-majors.service';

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
	type: string = '';

	constructor(
		private studyMajorsService: StudyMajorsService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private toastService: ToastService,
		private route: Router,
		private translate: TranslateService,
	) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadStudyMajors();
	}

	loadStudyMajors() {
		this.loading = true;
		this.studyMajorsService
			.getStudyMajorsList(
				{ page: this.pagination.page, name: this.searchQuery.name, status: this.searchQuery.status },
				this.type,
			)
			.subscribe(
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

	createNewStudyMajor(): void {
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.add'), [
				{
					inputName: 'name',
					inputValue: '',
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.studyMajorsService.createStudyMajor(result.name, this.type, 0).subscribe(
					() => {
						this.toastService.show(
							this.translate.instant('settings.dropdown_values.created_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.loading = false;
						this.loadStudyMajors();
					},
					() => {
						this.loading = false;
					},
					() => {
						this.loading = false;
					},
				);
			});
	}
	onEditStudyMajor(item: any): void {
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.update'), [
				{
					inputName: 'name',
					inputValue: item.name,
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.studyMajorsService.updateStudyMajor(item._id, result.name, this.type, item.order).subscribe(
					() => {
						this.toastService.show(this.translate.instant('settings.dropdown_values.update'), {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.loading = false;
						this.loadStudyMajors();
					},
					() => {
						this.loading = false;
					},
					() => {
						this.loading = false;
					},
				);
			});
	}

	onDeleteStudyMajor(item: any): void {
		this.dropdownValuesPopupService
			.openDeleteConfirmation(
				this.translate.instant('Delete'),
				this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_delete'),
			)
			.result.then(() => {
				this.studyMajorsService.deleteStudyMajor(item._id, this.type).subscribe(
					() => {
						this.toastService.show(
							this.translate.instant('settings.dropdown_values.deleted_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.loadStudyMajors();
					},
					() => {
						this.loading = false;
					},
					() => {
						this.loading = false;
					},
				);
			});
	}

	submitSearch({ query, filter }: any): void {
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
		this.pagination.page = 1;
		this.loadStudyMajors();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadStudyMajors();
	}
}
