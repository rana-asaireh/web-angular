import { Component, OnDestroy, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { FieldsBuilderService } from '../../services/fields-builder.service';
import { JobSeekerDynamicField } from '@shared/models/job-seeker-dynamic-field.model';
import { FilterStatusOptions } from '@shared/models/user.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { InputBuilderModalComponent } from '@shared/components/input-builder/input-builder-modal/input-builder-modal.component';
import { FormGroup } from '@angular/forms';
import { DROPDOWN_VALUES_INPUTS, INPUT_BUILDER_INPUTS_ICONS, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { USER_TYPES } from '@shared/constants/users';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { Subscription } from 'rxjs';

@Component({
	selector: 'hyr-job-seeker-fields-list',
	templateUrl: './job-seeker-fields-list.component.html',
	styleUrls: ['./job-seeker-fields-list.component.scss'],
})
export class JobSeekerFieldsListComponent implements OnInit, OnDestroy {
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	filterStatus: FilterStatusOptions = FilterStatusOptions.ACTIVE;
	searchQuery = '';
	jobSeekerFieldsList!: JobSeekerDynamicField;
	icons = INPUT_BUILDER_INPUTS_ICONS;
	noResultsFound = false;
	refreshTranslationSubscription: Subscription | undefined;

	constructor(
		private fieldsBuilderService: FieldsBuilderService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.activatedRoute.snapshot.queryParams;
			this.filterStatus = queryParams?.filter || FilterStatusOptions.ACTIVE;
			this.searchQuery = queryParams?.term || '';

			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getJobSeekerFieldsList();
		});

		this.refreshTranslationSubscription = this.fieldsBuilderService.refreshTranslationObservable$.subscribe(() => {
			this.getJobSeekerFieldsList();
		});
	}

	ngOnDestroy(): void {
		this.refreshTranslationSubscription?.unsubscribe();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.getUserType() === USER_TYPES.SYSTEM;
		this.canUpdate = this.currentUserService.getUserType() === USER_TYPES.SYSTEM;
		this.canDelete = this.currentUserService.getUserType() === USER_TYPES.SYSTEM;
	}

	getJobSeekerFieldsList(
		$event: {
			with_upload?: boolean;
			page?: number;
			limit?: number;
			query?: string;
			filter?: FilterStatusOptions;
		} = {
			page: this.paginationService.pagination.page,
			limit: 10,
			query: this.searchQuery || '',
			filter: this.filterStatus || FilterStatusOptions.ACTIVE,
			with_upload: false,
		},
	): void {
		this.fieldsBuilderService.getAvailableInputsList($event).subscribe((data: JobSeekerDynamicField) => {
			this.jobSeekerFieldsList = data;
			this.noResultsFound = !data.docs.length;
			this.paginationService.pagination.page = !isNaN($event.page as number) ? ($event.page as number) : 1;
			this.paginationService.setPagination(this.paginationService.pagination.page, data.totalDocs, data.limit);
		});
	}

	editFieldClicked(field: DynamicInput): void {
		// if composite
		if (field.children?.length) {
			this.router.navigate([`system-admin/form-builder/fields-builder/update/${field._id}`]);
		} else {
			this.showInputConfigModal(field);
		}
	}

	showInputConfigModal(field: DynamicInput | null = null): void {
		const inputConfigModalReference = this.modalService.open(InputBuilderModalComponent, {
			centered: true,
		});
		if (field) {
			inputConfigModalReference.componentInstance.hideMainFields = field.pre_defined;
			inputConfigModalReference.componentInstance.inputData = field;
		}
		console.log(field);

		if (!field?.pre_defined) {
			inputConfigModalReference.componentInstance.showFilterConfig = true;
		}
		inputConfigModalReference.componentInstance.showDisabledFromIntegration = true;
		inputConfigModalReference.componentInstance.disableOnEdit = true;
		inputConfigModalReference.componentInstance.showValidations = true;
		inputConfigModalReference.componentInstance.showWithBar = true;
		inputConfigModalReference.componentInstance.showWithComment = false;
		inputConfigModalReference.componentInstance.showPrefix = true;
		inputConfigModalReference.componentInstance.showNumberOfCharacters = true;
		inputConfigModalReference.componentInstance.showIsSensitiveDataCheckbox = true;
		inputConfigModalReference.componentInstance.excludedDropdownOptions = [DROPDOWN_VALUES_INPUTS.DEPARTMENTS];
		inputConfigModalReference.componentInstance.availableInputTypes = Object.values(INPUT_BUILDER_TYPES)
			.map((inputType: string) => {
				return inputType;
			})
			.filter(value => value !== INPUT_BUILDER_TYPES.TIME_PICKER);
		inputConfigModalReference.result.then(
			(result: { value: FormGroup; action: string }) => {
				switch (result.action) {
					case 'create':
						this.createCustomSingleField(result.value);
						break;
					case 'update':
						this.updateSingleField({ formGroup: result.value, field: field as DynamicInput });
						break;
				}
			},
			() => {},
		);
	}

	createCustomSingleField($event: FormGroup): void {
		this.fieldsBuilderService.addCustomField($event).subscribe((data: DynamicInput) => {
			this.fieldsBuilderService.refreshTranslations({ label: data.label });
			this.toastService.show(
				this.translateService.instant('settings.form_builder.new_custom_field_added_successfully'),
				{
					classname: 'bg-success text-light',
				},
			);
		});
	}

	updateSingleField($event: { formGroup: FormGroup; field: DynamicInput }): void {
		this.fieldsBuilderService.updateSingleField($event).subscribe((data: DynamicInput) => {
			if (!$event.field.pre_defined) {
				this.fieldsBuilderService.refreshTranslations({ label: data.label });
			} else {
				this.getJobSeekerFieldsList();
			}

			this.translateService
				.get('settings.form_builder.single_field_added_successfully')
				.subscribe(translatedMessage => {
					this.toastService.show(translatedMessage, {
						classname: 'bg-success text-light',
					});
				});
		});
	}

	deleteOrRestoreCustomField(field: DynamicInput): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.body = this.translateService.instant(
			field.deleted
				? 'settings.form_builder.are_you_sure_want_to_restore_this_custom_field'
				: 'settings.form_builder.are_you_sure_want_to_delete_this_custom_field',
		);
		modalReference.result
			.then(() => {
				this.fieldsBuilderService.deleteCustomField(field).subscribe(() => {
					this.getJobSeekerFieldsList({
						page: this.paginationService.pagination.page,
						filter: this.filterStatus,
					});
					this.toastService.show(
						this.translateService.instant(
							field.deleted
								? 'settings.form_builder.field_restored_successfully'
								: 'settings.form_builder.field_deleted_successfully',
						),
						{
							classname: 'bg-success text-light',
						},
					);
				});
			})
			.catch(() => {});
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}
	reset($event: FormGroup): void {
		$event.reset();
		this.filterStatus = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}
}
