import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import {
	RegistrationFormCategory,
	RegistrationFormCategoryList,
} from '@shared/models/registration-form-category.model';
import { RegistrationFormCategoriesService } from '../../services/registration-form-categories.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { FormGroup } from '@angular/forms';
import { RegistrationFormCategoryModalComponent } from '../registration-form-category-modal/registration-form-category-modal.component';

@Component({
	selector: 'hyr-registration-form-categories-list',
	templateUrl: './registration-form-categories-list.component.html',
	styleUrls: ['./registration-form-categories-list.component.scss'],
})
export class RegistrationFormCategoriesListComponent implements OnInit {
	categories!: RegistrationFormCategoryList;
	searchQuery = {
		name: '',
		status: FilterStatusOptions.ACTIVE,
	};
	isLoading = true;

	constructor(
		public modalService: NgbModal,
		public translateService: TranslateService,
		private registrationFormCategoriesService: RegistrationFormCategoriesService,
		private toastService: ToastService,
		private router: Router,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.initQueryParams();
	}

	initQueryParams(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const { filter, term } = this.route.snapshot.queryParams;
			this.searchQuery = {
				status: filter || FilterStatusOptions.ACTIVE,
				name: term || '',
			};

			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getRegistrationFormCategories(this.paginationService.pagination.page);
		});
	}

	getRegistrationFormCategories(page = 1, params = {}): void {
		this.isLoading = true;
		this.registrationFormCategoriesService.getList({ ...params, page, ...this.searchQuery }).subscribe(
			categories => {
				this.paginationService.setPagination(page, categories.totalDocs, categories.limit);
				this.categories = categories;
				this.isLoading = false;
			},
			() => (this.isLoading = false),
		);
	}

	changePage(page: any): void {
		this.paginationService.changePage(page);
	}

	deleteModal(category: RegistrationFormCategory): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.header = `settings.dropdown_values.${category.deleted ? 'restore' : 'delete'}`;
		modal.componentInstance.body = this.translateService.instant(
			`settings.form_builder.categories.${
				category.deleted ? 'restore_form_modal_text' : 'delete_form_modal_text'
			}`,
			{
				category: category.name,
			},
		);

		modal.result
			.then(result => {
				if (result) {
					this.registrationFormCategoriesService
						.delete(category._id || '', category.deleted || false)
						.subscribe(() => {
							this.getRegistrationFormCategories(this.paginationService.pagination.page);
							this.toastService.show(
								this.translateService.instant(
									`settings.form_builder.categories.${
										category.deleted ? 'restored_successfully' : 'deleted_successfully'
									}`,
								),
								{ classname: 'bg-success text-light' },
							);
						});
				}
			})
			.catch(() => {});
	}

	openUpsertModal(category?: RegistrationFormCategory): void {
		const modal = this.modalService.open(RegistrationFormCategoryModalComponent);
		modal.componentInstance.category = category;
		modal.result
			.then(result => {
				if (result) {
					this.getRegistrationFormCategories(this.paginationService.pagination.page);
				}
			})
			.catch(() => {});
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.searchQuery.status = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}
}
