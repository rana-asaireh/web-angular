import { Component, OnInit } from '@angular/core';
import { FilterStatusOptions } from '@shared/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { AddRegistrationFormModalComponent } from '../add-registration-form-modal/add-registration-form-modal.component';
import { ADMIN_ROLES } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { RegistrationFormBuilderService } from '../services/registration-form-builder.service';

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

	// openAddNewRegistrationFormModal(): void {
	// 	const modalReference = this.modalService.open(AddRegistrationFormModalComponent);
	// 	modalReference.componentInstance.header = this.translateService.instant(
	// 		'settings.form_builder.add_new_registration_form',
	// 	);
	// 	modalReference.componentInstance.body = this.translateService.instant(
	// 		'talent_acquisition.submit_evaluation_confirmation_body',
	// 	);
	// 	modalReference.result.then(
	// 		() => {},
	// 		() => {},
	// 	);
	// }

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
