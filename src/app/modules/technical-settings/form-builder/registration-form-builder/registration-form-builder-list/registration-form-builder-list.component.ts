import { Component, OnInit } from '@angular/core';
import { FilterStatusOptions } from '@shared/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { RegistrationFormBuilderService } from '../../services/registration-form-builder.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ToastService } from '@shared/services/toast/toast.service';
import { RegistrationForm } from '@shared/models/registration-form.model';
import { upperCase } from '@shared/utilities/string';
import { USER_TYPES } from '@shared/constants/users';
import { ActivatedRoute, Router } from '@angular/router';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-registration-form-builder-list',
	templateUrl: './registration-form-builder-list.component.html',
	styleUrls: ['./registration-form-builder-list.component.scss'],
})
export class RegistrationFormBuilderListComponent implements OnInit {
	canCreate = false;
	canEdit = false;
	canDelete = false;
	availableForms: RegistrationForm[] = [];
	selectedForms: RegistrationForm[] = [];
	targetList: RegistrationForm[] = [];
	filterStatus: FilterStatusOptions = FilterStatusOptions.ACTIVE;
	searchQuery = '';

	constructor(
		private modalService: NgbModal,
		private toastService: ToastService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private registrationFormBuilderService: RegistrationFormBuilderService,
		private activatedRoute: ActivatedRoute,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.activatedRoute.queryParamMap.subscribe(() => {
			// read selected filter or search term from url if exist
			const queryParams = this.activatedRoute.snapshot.queryParams;
			this.filterStatus = queryParams?.filter || FilterStatusOptions.ACTIVE;
			this.searchQuery = queryParams?.term || '';
			this.getRegistrationFormList();
		});

		this.getRegistrationFormList();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.getUserType() === USER_TYPES.SYSTEM;
		this.canEdit = this.currentUserService.getUserType() === USER_TYPES.SYSTEM;
		this.canDelete = this.currentUserService.getUserType() === USER_TYPES.SYSTEM;
	}

	getRegistrationFormList(
		$event: { query: string; filter: FilterStatusOptions } = { query: this.searchQuery, filter: this.filterStatus },
	): void {
		this.registrationFormBuilderService
			.getRegistrationFormsList($event)
			.subscribe((registrationFormsList: RegistrationForm[]) => {
				registrationFormsList.forEach((form: RegistrationForm) => {
					form.name = form.translations?.[upperCase(this.currentUserService.getCurrentLanguage())]?.name
						? form.translations?.[upperCase(this.currentUserService.getCurrentLanguage())]?.name
						: form.name;
				});

				this.availableForms = registrationFormsList.filter((form: RegistrationForm) => {
					return !form.selected;
				});
				this.selectedForms = registrationFormsList.filter((form: RegistrationForm) => {
					return form.selected;
				});
			});
	}

	updateFormSelectStatus(payload: { id: string; action: string; list: RegistrationForm[] }): void {
		this.registrationFormBuilderService.updateRegistrationFormSelectStatus(payload).subscribe(() => {
			this.getRegistrationFormList();
		});
	}

	deleteOrRestoreRegistrationForm(item: RegistrationForm): void {
		const modalReference = this.modalService.open(ModalComponent, { centered: true });
		modalReference.componentInstance.body = this.translateService.instant(
			item.deleted
				? 'settings.form_builder.are_you_sure_you_want_to_restore_this_form'
				: 'settings.form_builder.are_you_sure_you_want_to_delete_this_form',
		);
		modalReference.result.then(
			() => {
				this.registrationFormBuilderService.deleteRegistrationForm(item).subscribe(() => {
					this.toastService.show(
						this.translateService.instant(
							item.deleted
								? 'settings.form_builder.registration_form_restored_successfully'
								: 'settings.form_builder.registration_form_deleted_successfully',
						),
						{
							classname: 'bg-success text-light',
						},
					);
					this.getRegistrationFormList();
				});
			},
			() => {},
		);
	}

	submitSearch($event: { query: string; filter: FilterStatusOptions }): void {
		this.filterStatus = $event.filter;
		this.getRegistrationFormList($event);
	}

	dropInListColumn($event: any): void {
		if (!$event.event.data.deleted) {
			if ($event.list === undefined) {
				$event.list = [];
			}
			if ($event.list && $event.event.dropEffect === 'move') {
				this.addItemInDestinationArea($event);
				this.targetList = [...$event.list];
			}
		}
	}

	moveItem($event: any): void {
		if ($event.effect === 'move' && !$event.item.deleted) {
			const index = $event.list.indexOf($event.item);
			$event.list.splice(index, 1);
			const itemIndex = $event.list.findIndex((registrationForm: RegistrationForm) => {
				return registrationForm._id === $event.item._id;
			});

			// // if item no in current list then its moved to another list
			if (itemIndex === -1) {
				this.updateFormSelectStatus({ id: $event.item._id, action: $event.action, list: this.targetList });
			}
			// if item still in list then its reordering
			else {
				this.registrationFormBuilderService.reorderRegistrationForms($event.list).subscribe(() => {
					this.getRegistrationFormList();
				});
			}
		} else {
			this.showAlertModal('settings.form_builder.you_cant_select_deleted_registration_form');
		}
	}

	addItemInDestinationArea($event: any): void {
		let index = $event.event.index;
		if (typeof index === 'undefined') {
			index = $event.list?.length;
		}
		$event.list?.splice(index, 0, $event.event.data);
	}

	showAlertModal(text: string): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.type = 'alert';
		modal.componentInstance.body = this.translateService.instant(text);
	}

	copyRegistrationForm(formId: string): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.form_builder.are_you_sure_you_want_to_copy_this_registration_form',
		);
		modal.result
			.then(() => {
				this.registrationFormBuilderService.copyRegistrationForm(formId).subscribe(() => {
					this.toastService.show(
						this.translateService.instant('settings.form_builder.registration_form_copied_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
					this.getRegistrationFormList();
				});
			})
			.catch(() => {});
	}
	reset($event: FormGroup): void {
		$event.reset();
		this.filterStatus = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}
}
