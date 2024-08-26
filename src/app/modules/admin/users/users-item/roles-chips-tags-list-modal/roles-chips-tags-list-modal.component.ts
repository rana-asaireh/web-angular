import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ChipsTagsList } from '@shared/models/chips-tags-list-modal-model';
import { Role } from '@shared/models/user.model';

@Component({
	selector: 'hyr-roles-chips-tags-list-modal',
	templateUrl: './roles-chips-tags-list-modal.component.html',
	styleUrls: ['./roles-chips-tags-list-modal.component.scss'],
})
export class RolesChipsTagsListModalComponent implements OnInit {
	@Input() roles: Role[] = [];
	@Input() currentUserLanguage = '';
	@Input() tagsTitle = '';
	@Input() showNoItemsMessage = true;
	formattedRoles: ChipsTagsList = [];

	constructor(public modalService: NgbModal, private router: Router) {}

	ngOnInit(): void {
		this.formatRoles();
	}

	viewRole({ roleId }: { roleId: string }): void {
		this.modalService.dismissAll();
		this.router.navigateByUrl(`/admin/roles/view/${roleId}`);
	}

	formatRoles(): void {
		this.formattedRoles = this.roles?.map(({ _id, fixed, translations, name }) => {
			const description = translations?.[this.currentUserLanguage]?.description;
			return {
				label: fixed ? translations?.[this.currentUserLanguage]?.name || name : name,
				_id,
				icon: 'ri-question-fill',
				isClickable: !fixed,
				isShowIcon: fixed && description,
				description,
			};
		}) as ChipsTagsList;
	}

	showFixedRoleDescription({ roleDescription }: { roleDescription: string }): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.header = 'settings.role_description';
		modal.componentInstance.isSubmitButtonShown = false;
		modal.componentInstance.body = roleDescription;
	}
}
