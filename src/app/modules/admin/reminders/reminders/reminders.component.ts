import { Component, OnInit } from '@angular/core';
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {Pagination} from "@shared/models/pagination.model";
import {ADMIN_ROLES, getPaginationInitials, TOAST_DEFAULT_DELAY} from "@shared/constants";
import {TranslateService} from "@ngx-translate/core";
import {ToastService} from "@shared/services/toast/toast.service";
import {ModalComponent} from "@shared/components/modal/modal.component";
import {RemindersService} from "./reminders.service";
import {Reminders} from "@shared/models/reminders.model";
import {CurrentUserService} from "@shared/services/current-user/current-user.service";

@Component({
	selector: 'hyr-reminders',
	templateUrl: './reminders.component.html',
	styleUrls: ['./reminders.component.scss'],
})
export class RemindersComponent implements OnInit {
    canCreate = false;
    canUpdate = false;
    canDelete = false;
    pagination: Pagination = getPaginationInitials();
    remindersList!:Reminders;

	constructor(
        private remindersService: RemindersService,
        private modalService: NgbModal,
        private translateService: TranslateService,
        private toastService: ToastService,
        private currentUserService: CurrentUserService
        ) {}

	ngOnInit(): void {
        this.getRemindersList();
        this.initRoles();
    }

    initRoles(): void {
        this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.SLA_REMINDER_CREATE);
        this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.SLA_REMINDER_UPDATE);
        this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.SLA_REMINDER_DELETE);
    }

    getRemindersList(page: number = 1): void {
        this.remindersService.getAllReminders(page).subscribe((data: Reminders )=> {
            this.remindersList = data;
            this.setPagination(this.pagination.page, data.totalDocs, data.limit);
        });
    }

    deleteReminder(id: string): void {
        const modal = this.modalService.open(ModalComponent, { size: 'md' });
        modal.componentInstance.header = this.translateService.instant('settings.reminders.delete_reminder');
        modal.componentInstance.body = this.translateService.instant('settings.reminders.are_you_sure_you_want_to_delete_this_reminder');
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
                    })
                },
                () => {},
            )
            .catch(() => {})
            .finally();
    }

    setPagination(page: number, collectionSize: number, pageSize: number): void {
        this.pagination.page = page;
        this.pagination.collectionSize = collectionSize;
        this.pagination.pageSize = pageSize;
    }

    changePage(event: any): void {
        this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
        this.getRemindersList(this.pagination.page);
    }
}
