import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ADMIN_ROLES } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { CreateDictionaryComponent } from '../create-dictionary/create-dictionary.component';

@Component({
	selector: 'hyr-dictionary-list',
	templateUrl: './dictionary-list.component.html',
	styleUrls: ['./dictionary-list.component.scss'],
})
export class DictionaryListComponent implements OnInit {
	canCreate = false;
	canEdit = false;
	canDelete = false;

	constructor(private currentUserService: CurrentUserService, public modalService: NgbModal) {}

	ngOnInit(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_DELETE);
	}

	searchSubmitted(event: any): void {
		console.log(event);
	}

	openCreateDictionaryModal(): void {
		const modal = this.modalService.open(CreateDictionaryComponent);
		modal.result
			.then(
				() => {
					// submit
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}
}
