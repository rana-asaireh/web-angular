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
	usersList: UsersListInterface = { page: 0, limit: 0, totalDocs: 0 };
	alertMessage = '';
	alertType = ALERT_TYPES.SUCCESS;
	loading: Boolean = false;
	pagination = {
		page: 1,
		pageSize: 1,
		collectionSize: 1,
	};

	constructor(
		private usersService: UsersService,
		public _modalService: NgbModal,
		public translateService: TranslateService,
	) {}
	ngOnInit(): void {
		this.loading = true;
		this.usersService.getUsersList({ page: 1 }).subscribe(
			(res: UsersListInterface) => {
				this.loading = false;
				this.usersList = res;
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
							this.alertMessage = this.translateService.instant(
								'settings.admin.users.deleted_user_success_body',
								{ user: name },
							);
							this.usersService.getUsersList({ page: 1 }).subscribe((res: UsersListInterface) => {
								this.setPagination(res.page, res.totalDocs, res.limit);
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
	setPagination(page: number, collectionSize: number, pageSize: number) {
		this.pagination.page = page;
		this.pagination.collectionSize = collectionSize;
		this.pagination.pageSize = pageSize;
	}
	changePage(event: any) {
		this.loading = true;
		this.usersService.getUsersList({ page: event }).subscribe((res: UsersListInterface) => {
			this.usersList = res;
			this.loading = false;
		});
	}
}
