import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { UsersService } from '../services/users.service';
import { UsersListInterface, UserInterface } from '../models/users.models';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from 'src/app/shared/components/modal/modal.component';
import { ALERT_TYPES } from 'src/app/shared/components/alert/alert.component';
import { TranslateService } from '@ngx-translate/core';
@Component({
	selector: 'hyr-users-list',
	templateUrl: './users-list.component.html',
	styleUrls: ['./users-list.component.scss'],
	encapsulation: ViewEncapsulation.None,
})
export class UsersListComponent implements OnInit {
	usersList: UsersListInterface = {};
	alertMessage = '';
	alertType = ALERT_TYPES.SUCCESS;
	loading: Boolean = false;
	constructor(
		private usersService: UsersService,
		public _modalService: NgbModal,
		public translateService: TranslateService,
	) {}
	ngOnInit(): void {
		this.usersService.getUsersList().subscribe((res: UsersListInterface) => {
			this.usersList = res;
		});
	}
	async deleteModal(user: UserInterface) {
		const name = user.first_name + ' ' + user.last_name;
		const modal = this._modalService.open(ModalComponent, { centered: true, windowClass: 'custom-modal-content' });

		modal.componentInstance.header = this.translateService.instant('settings.admin.users.delete_user_label');
		modal.componentInstance.body = this.translateService.instant('settings.admin.users.delete_user_text', {
			user: name,
		});
		modal.result
			.then(result => {
				if (result) {
					this.loading = true;
					this.usersService.deleteUser(user._id).subscribe(
						result => {
							this.loading = false;
							this.alertMessage = this.translateService.instant(
								'settings.admin.users.deleted_user_success_body',
								{ user: name },
							);
							this.usersService.getUsersList().subscribe((res: UsersListInterface) => {
								this.usersList = res;
							});
						},
						() => {
							this.loading = false;
						},
						() => {
							this.loading = false;
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}
}
