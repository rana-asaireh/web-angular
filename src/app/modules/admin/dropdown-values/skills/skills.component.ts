import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { SkillsList } from 'src/app/shared/models/skills.model';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	PAGINATION_INITIALS,
	TOAST_DEFAULT_DELAY,
} from '../../../../shared/constants';
import { DropdownValuesPopupService } from '../popups/popup.service';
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
		status: '',
	};
	startWith = '';
	type = '';

	constructor(
		private skillsService: SkillsService,
		private route: Router,
		private translate: TranslateService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadSkills();
	}

	loadSkills(): void {
		this.loading = true;
		this.skillsService
			.getSkillsList(
				{
					page: this.pagination.page,
					name: this.searchQuery.name,
					status: this.searchQuery.status,
					startWith: this.startWith,
				},
				this.type,
			)
			.subscribe(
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

	onDelete(item: any): void {
		this.dropdownValuesPopupService
			.openDeleteConfirmation(
				this.translate.instant('Delete'),
				this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_delete'),
			)
			.result.then(() => {
				this.skillsService.deleteStatus(item._id, this.type).subscribe(
					() => {
						this.toastService.show('Deleted Successfully', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.loadSkills();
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

	createNew(): void {
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.add'), [
				{
					inputName: 'name',
					inputValue: '',
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.skillsService.createStatus(result.name, this.type, 0).subscribe(
					() => {
						this.loading = false;
						this.loadSkills();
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
	onEdit(item: any): void {
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.update'), [
				{
					inputName: 'name',
					inputValue: item.name,
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.skillsService.updateStatus(item._id, result.name, this.type, item.order).subscribe(
					() => {
						this.loading = false;
						this.loadSkills();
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
		this.loadSkills();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadSkills();
	}

	letterSelected(letter: string): void {
		this.startWith = letter;
		this.loadSkills();
	}
}
