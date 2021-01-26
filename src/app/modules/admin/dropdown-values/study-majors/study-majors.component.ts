import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { StudyMajorsList } from 'src/app/shared/models/study-majors.model';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { PAGINATION_INITIALS, TOAST_DEFAULT_DELAY } from '../../../../shared/constants';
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

	sectorsService: any;
	translate: any;
	constructor(
		private studyMajorsService: StudyMajorsService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private toastService: ToastService,
	) {}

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

	onDelete(item: any): void {
		this.dropdownValuesPopupService
			.openDeleteConfirmation('Delete Sector', 'Are you sure you want to delete this sector ?')
			.result.then(() => {
				this.sectorsService.deleteSector(item._id, this.type).subscribe(
					() => {
						this.toastService.show('Deleted Successfully', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.loadSectors();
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
	type(_id: any, type: any) {
		throw new Error('Method not implemented.');
	}
	loadSectors() {
		throw new Error('Method not implemented.');
	}
	createNew() {
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('setting.dropdown_values.add_new_sector'), [
				{
					inputName: 'name',
					inputValue: '',
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.sectorsService.createSector(result.name, this.type, 0).subscribe(
					() => {
						this.loading = false;
						this.loadSectors();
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
			.openCreatePopup('settings.dropdown_values.update_sector', [
				{
					inputName: 'name',
					inputValue: item.name,
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.sectorsService.updateSector(item._id, result.name, this.type, item.order).subscribe(
					() => {
						this.loading = false;
						this.loadSectors();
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
