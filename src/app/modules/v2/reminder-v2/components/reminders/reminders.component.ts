import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { RemindersService } from '../../services/reminders.service';
import { Reminder, Reminders } from '@shared/models/reminders.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { ReminderFormModalComponent } from '../reminder-form-modal/reminder-form-modal.component';
import { FormGroup } from '@angular/forms';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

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
		public paginationService: PaginationService,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.loadReminderData();
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.SLA_REMINDER_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.SLA_REMINDER_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.SLA_REMINDER_DELETE);
	}

	loadReminderData(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			const term = encodeURI(params.get('term') || '');
			this.getRemindersList(this.paginationService.pagination.page, term);
		});
	}

	getRemindersList(page: number = 1, term: string = ''): void {
		this.remindersService.getAllReminders(page, term).subscribe((data: Reminders) => {
			this.remindersList = data;
			this.paginationService.setPagination(this.paginationService.pagination.page, data.totalDocs, data.limit);
		});
	}

	deleteReminder(id: string): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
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
		this.paginationService.changePage(event);
		this.paginationService.updateURL();
	}

	getReminderAction(reminder: Reminder): string {
		const currentLanguage = this.currentUserService.getCurrentLanguage()?.toUpperCase();
		return reminder.action?.translations?.[currentLanguage]?.action || reminder?.action?.action;
	}

	getReminderCreationDate(reminder: Reminder): Date {
		return reminder.created_at;
	}

	editReminder(reminderId?: string): void {
		const modal = this.modalService.open(ReminderFormModalComponent);
		modal.componentInstance.reminderId = reminderId;
		modal.result.then(() => this.loadReminderData());
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.filtersV2Service.resetFilters($event);
	}
}
