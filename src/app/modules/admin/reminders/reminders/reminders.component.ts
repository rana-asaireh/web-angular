import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { RemindersService } from './reminders.service';
import { Reminder, Reminders } from '@shared/models/reminders.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginateService } from '@shared/components/pagination/paginate.service';

@Component({
	selector: 'hyr-reminders',
	templateUrl: './reminders.component.html',
	styleUrls: ['./reminders.component.scss'],
})
export class RemindersComponent implements OnInit {
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	remindersList!: Reminders;

	constructor(
		private remindersService: RemindersService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
		public paginateService: PaginateService,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const newSelectedPageInUrl = +(params.get('page') || '1');
			this.paginateService.pagination.page = newSelectedPageInUrl;
			this.getRemindersList();
		});
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.SLA_REMINDER_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.SLA_REMINDER_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.SLA_REMINDER_DELETE);
	}

	getRemindersList(page: number = 1): void {
		this.remindersService.getAllReminders(page).subscribe((data: Reminders) => {
			this.remindersList = data;
			this.paginateService.setPagination(this.paginateService.pagination.page, data.totalDocs, data.limit);
		});
	}

	deleteReminder(id: string): void {
		const modal = this.modalService.open(ModalComponent, { size: 'md' });
		modal.componentInstance.header = this.translateService.instant('settings.reminders.delete_reminder');
		modal.componentInstance.body = this.translateService.instant(
			'settings.reminders.are_you_sure_you_want_to_delete_this_reminder',
		);
		modal.result
			.then(
				() => {
					this.remindersService.deleteReminder(id).subscribe(() => {
						this.toastService.show(
							this.translateService.instant('settings.reminders.reminder_deleted_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.getRemindersList();
					});
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	changePage(event: any): void {
		this.paginateService.changePage(event);
		this.paginateService.updateURL();
	}

	getReminderAction(reminder: Reminder): string {
		const currentLanguage = this.currentUserService.getCurrentLanguage()?.toUpperCase();
		return reminder.action?.translations?.[currentLanguage]?.action || reminder?.action?.action;
	}
}
