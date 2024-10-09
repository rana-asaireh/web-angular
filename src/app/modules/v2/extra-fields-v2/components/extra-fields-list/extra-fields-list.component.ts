import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { INPUT_BUILDER_INPUTS_ICONS } from '@shared/constants/inputs';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { ExtraField, ExtraFieldsList } from '@shared/models/extra-field.model';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { ExtraFieldsServiceInterface } from '@v2/extra-fields-v2/services/extra-fields-interface.service';

@Component({
	selector: 'hyr-extra-fields-list',
	templateUrl: './extra-fields-list.component.html',
	styleUrls: ['./extra-fields-list.component.scss'],
})
export class ExtraFieldsListComponent implements OnInit {
	@Input() extraFieldsService!: ExtraFieldsServiceInterface;
	@Input() canCreate = false;
	@Input() canUpdate = false;
	@Input() canDelete = false;
	@Input() showExtraInputs = false;
	@Input() translationsPrefix?: string;
	extraFieldsList!: ExtraFieldsList;
	selectedFilter = FilterStatusOptions.ACTIVE;
	isLoading = false;
	searchQuery: { [key: string]: string } = {
		term: '',
		status: FilterStatusOptions.ACTIVE,
	};
	searchInputValue = '';
	INPUT_BUILDER_INPUTS_ICONS = INPUT_BUILDER_INPUTS_ICONS;
	extraFieldGroup!: string;
	currentLanguage = '';

	constructor(
		public modalService: NgbModal,
		private toastService: ToastService,
		private translateService: TranslateService,
		private router: Router,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		private currentUserService: CurrentUserService,
		private getFieldTranslation: getFieldTranslationPipe,
	) {}

	ngOnInit(): void {
		this.extraFieldGroup = this.route.snapshot.params.group;
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const queryParams = this.route.snapshot.queryParams;
			this.selectedFilter = queryParams?.filter || FilterStatusOptions.ACTIVE;
			this.searchQuery = { term: queryParams?.term || '', status: this.selectedFilter };
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.getJobExtraFieldsList();
		});
		this.getCurrentLang();
	}

	getJobExtraFieldsList(): void {
		this.isLoading = true;
		this.extraFieldsService
			.getAll(
				{
					page: this.paginationService.pagination.page,
					status: this.searchQuery.status,
					term: this.searchQuery.term || '',
				},
				this.extraFieldGroup,
			)
			.subscribe(
				data => {
					this.extraFieldsList = data;
					this.paginationService.setPagination(data.page, data.totalDocs, data.limit);
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	goToEdit(input: ExtraField | null = null): void {
		this.router.navigate(['update/' + input?._id], {
			relativeTo: this.route,
		});
	}

	onDeleteRestore(extraField: ExtraField): void {
		const deleted = !!extraField.deleted;
		const name = this.getFieldTranslation.transform(extraField);
		const modal = this.modalService.open(ModalComponent, { centered: true });

		if (deleted) {
			modal.componentInstance.body = this.translateService.instant(
				'settings.offer_settings.restore_form_modal_text',
				{
					form: name,
				},
			);
			modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.restore');
		} else {
			modal.componentInstance.body = this.translateService.instant(
				'settings.offer_settings.delete_form_modal_text',
				{
					form: name,
				},
			);
			modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
		}

		modal.result
			.then(result => {
				if (result) {
					this.isLoading = true;
					this.extraFieldsService.delete(extraField._id || '', deleted, this.extraFieldGroup).subscribe(
						() => {
							this.onActionSuccess({
								message: extraField.deleted
									? 'settings.restore_value_success'
									: 'settings.delete_value_success',
								value: name,
							});
						},

						() => {
							this.isLoading = false;
						},
						() => {
							this.isLoading = false;
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}

	getCurrentLang(): void {
		this.currentLanguage = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
	}

	onActionSuccess({ message, value = '' }: { message: string; value?: string }): void {
		this.getJobExtraFieldsList();
		this.toastService.show(this.translateService.instant(message, { value }), {
			classname: 'bg-success text-light',
		});
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.searchQuery.status = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}
}
