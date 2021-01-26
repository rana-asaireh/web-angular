import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { FunctionalAreasList } from 'src/app/shared/models/functional-areas.model';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	PAGINATION_INITIALS,
	TOAST_DEFAULT_DELAY,
} from '../../../../shared/constants';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { FunctionalAreasService } from './functional-areas.service';

@Component({
	selector: 'hyr-functional-areas',
	templateUrl: './functional-areas.component.html',
	styleUrls: ['./functional-areas.component.scss'],
})
export class FunctionalAreasComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	functionalAreasList: FunctionalAreasList | null = null;
	searchQuery: any = {
		name: '',
		status: '',
	};
	type: string = DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER;

	sectorsService: any;

	constructor(
		private functionalAreasService: FunctionalAreasService,
		private route: Router,
		private translate: TranslateService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadFunctionalAreas();
	}

	loadFunctionalAreas(): void {
		this.loading = true;
		this.functionalAreasService
			.getFunctionalAreasList(
				{ page: this.pagination.page, name: this.searchQuery.name, status: this.searchQuery.status },
				this.type,
			)
			.subscribe(
				(res: FunctionalAreasList) => {
					this.loading = false;
					this.functionalAreasList = res;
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

	submitSearch({ query, filter }: any): void {
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
		this.pagination.pageSize = 1;
		this.loadFunctionalAreas();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadFunctionalAreas();
	}
}
