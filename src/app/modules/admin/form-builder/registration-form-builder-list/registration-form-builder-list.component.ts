import { Component, OnInit } from '@angular/core';
import { FilterStatusOptions } from '@shared/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ADMIN_ROLES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { RegistrationFormBuilderService } from '../services/registration-form-builder.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-registration-form-builder-list',
	templateUrl: './registration-form-builder-list.component.html',
	styleUrls: ['./registration-form-builder-list.component.scss'],
})
export class RegistrationFormBuilderListComponent implements OnInit {
	// TODO:: update the permsiion to default false
	canCreate = true;
	canEdit = true;
	canDelete = true;
	availableForms = [];
	selectedForms = [];

	constructor(
		private modalService: NgbModal,
		private toastService: ToastService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private registrationFormBuilderService: RegistrationFormBuilderService,
	) {}

	ngOnInit(): void {
		this.getRegistrationFormList();
	}

	getRegistrationFormList(): void {
		// TODO:: update the type
		this.registrationFormBuilderService.getRegistrationFormsList().subscribe((registrationFormsList: any) => {
			this.availableForms = registrationFormsList.docs;
			console.log(registrationFormsList);
		});
	}

	// TODO:: update the permission
	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_DELETE);
	}

	// TODO :: update the type
	deleteRegistrationForm(item: any): void {
		const modalReference = this.modalService.open(ModalComponent, { centered: true });
		modalReference.componentInstance.body = this.translateService.instant(
			'settings.form_builder.are_you_sure_you_want_to_delete_this_form',
		);
		modalReference.result.then(
			() => {
				this.registrationFormBuilderService.deleteRegistrationForm(item).subscribe(() => {
					this.toastService.show(
						this.translateService.instant('settings.form_builder.registration_form_deleted_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
				});
			},
			() => {},
		);
	}

	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		console.log($event);
		// this.searchQuery = {
		//     name: $event.query,
		//     status: $event.filter,
		// };
		// this.getFormsList();
	}

	dropInAllAvailableForms($event: any): void {
		if ($event.list === undefined) {
			$event.list = [];
		}
		if ($event.list && $event.event.dropEffect === 'move') {
			this.addItemInDestinationArea($event);
		}
	}

	moveItem($event: any): void {
		if ($event.effect === 'move') {
			const index = $event.list.indexOf($event.item);
			$event.list.splice(index, 1);
		}
	}

	dropInSelectedForms($event: any): void {
		if ($event.list === undefined) {
			$event.list = [];
		}
		if ($event.list && $event.event.dropEffect === 'move') {
			this.addItemInDestinationArea($event);
		}

		console.log(this.selectedForms);
	}

	addItemInDestinationArea($event: any): void {
		let index = $event.event.index;
		if (typeof index === 'undefined') {
			index = $event.list?.length;
		}

		console.log($event);
		$event.list?.splice(index, 0, $event.event.data);
	}
}
