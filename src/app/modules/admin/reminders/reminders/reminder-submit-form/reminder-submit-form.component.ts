import {Component, OnInit} from '@angular/core';
import {FormGroup} from "@angular/forms";
import {NgbActiveModal, NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {INPUT_BUILDER_TYPES, REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY} from "@shared/constants";
import {RemindersService} from "../reminders.service";
import {ReminderActionModel} from "@shared/models/reminder-action.model";
import {Option} from "@shared/models/dynamic-input.model";
import {Reminder} from "@shared/models/reminders.model";
import {Location} from "@angular/common";
import {ActivatedRoute, ParamMap, Router} from "@angular/router";
import {TranslateService} from "@ngx-translate/core";
import {ToastService} from "@shared/services/toast/toast.service";
import {ModalComponent} from "@shared/components/modal/modal.component";

@Component({
    selector: 'hyr-reminder-submit-form',
    templateUrl: './reminder-submit-form.component.html',
    styleUrls: ['./reminder-submit-form.component.scss']
})
export class ReminderSubmitFormComponent implements OnInit {
    formGroup: FormGroup = new FormGroup({});
    reminder!: Reminder;
    selectedAction: ReminderActionModel | undefined;
    actionsList: ReminderActionModel[] = [];
    reminderId = '';
    action = {
        placeholder: 'settings.reminders.action',
        key: 'action',
        label: 'settings.reminders.action',
        type: INPUT_BUILDER_TYPES.DROPDOWN_LIST.key,
        validations: {
            exists: true,
        },
        options: [] as Option[]
    };

    timeValue = {
        key: 'time_value',
        placeholder: 'settings.reminders.time_value',
        label: 'settings.reminders.time_value',
        type: INPUT_BUILDER_TYPES.DROPDOWN_LIST.key,
        validations: {
            exists: true,
        },
        options:[...Array(30).keys()].map((item: number)=> {
            return {
                "_id": (item + 1).toString(),
                "option": (item + 1).toString()
            }
        }),
    };

    timeUnit = {
        key: 'time_unit',
        placeholder: 'settings.reminders.time_unit',
        label: 'settings.reminders.time_unit',
        type: INPUT_BUILDER_TYPES.DROPDOWN_LIST.key,
        validations: {
            exists: true,
        },
        options: [
            {_id:'hour', option: 'settings.reminders.hour/s'},
            {_id:'day', option: 'settings.reminders.day/s'},
            {_id:'month', option: 'settings.reminders.month/s'},
        ],
    };

    limit = {
        key: 'limit',
        placeholder: 'settings.reminders.limit',
        label: 'settings.reminders.limit',
        type: INPUT_BUILDER_TYPES.DROPDOWN_LIST.key,
        validations: {
            exists: true,
        },
        options:[...Array(5).keys()].map((item: number)=> {
            return {
                "_id": (item + 1).toString(),
                "option": (item + 1).toString()
            }
        }),
    }

    constructor(public modal: NgbActiveModal,
                private remindersService: RemindersService,
                private location: Location,
                private router: Router,
                private activatedRoute: ActivatedRoute,
                private translateService: TranslateService,
                private toastService: ToastService,
                private modalService: NgbModal) { }

    ngOnInit(): void {
        this.getRemindersActions();

        this.activatedRoute.paramMap.subscribe((params: ParamMap) => {
            this.reminderId = params.get('id') as string;
            if (this.reminderId) {
                this.getReminder();
            }
        });
    }

    submit(): void {
        console.log(this.formGroup.value)
        console.log(this.formGroup.controls)
        this.formGroup.markAllAsTouched();
        if (this.formGroup.valid) {
            this.modal.close(
                {
                    action: this.formGroup.value.action,
                    time: {
                        unit: this.formGroup.value.time_unit,
                        value: this.formGroup.value.time_value
                    }
                }
            );
        }
    }

    actionChanged(event: any): void {
        this.selectedAction = this.actionsList.find((action:ReminderActionModel) => {
            return action._id ===  event.id;
        })
    }

    getRemindersActions(): void {
        this.remindersService.getActionsList().subscribe((data:ReminderActionModel[]) => {
            console.log(data)
            this.actionsList = data;
            this.action = {
                ...this.action,
                options: data.map((action: ReminderActionModel) => {
                    return {
                        _id: action._id, option: action.action
                    }
                })
            }
        })
    }

    getReminder(): void {
        this.remindersService.getReminder(this.reminderId).subscribe((data: Reminder) => {
            this.reminder = data;
            this.selectedAction = this.actionsList.find((action:ReminderActionModel) => {
                return action._id ===  data.action._id;
            })
            this.formGroup.patchValue({action: data.action._id});
            this.formGroup.patchValue({time_value: data.time.value});
            this.formGroup.patchValue({time_unit: data.time.unit});
            this.formGroup.patchValue({limit: data.limit});
        })
    }

    addNewReminder(): void {
        this.remindersService.addNewReminder({
            action: this.formGroup.value.action,
            limit: this.formGroup.value.limit,
            time: {
                value: this.formGroup.value.time_value,
                unit: this.formGroup.value.time_unit
            }
        }).subscribe(() => {
            this.toastService.show(
                this.translateService.instant('settings.reminders.new_reminder_added_successfully'),
                {
                    classname: 'bg-success text-light',
                    delay: TOAST_DEFAULT_DELAY,
                },
            );

            setTimeout(() => {
                this.router.navigate(['/admin/reminders']);
            }, REDIRECT_AFTER_TIME);
        })
    }

    updateReminder(): void {
        this.remindersService.updateReminder({
            id: this.reminderId,
            action: this.formGroup.value.action,
            limit: this.formGroup.value.limit,
            time: {
                value: this.formGroup.value.time_value,
                unit: this.formGroup.value.time_unit
            }
        }).subscribe(() => {
            this.toastService.show(
                this.translateService.instant('settings.reminders.reminder_updated_successfully'),
                {
                    classname: 'bg-success text-light',
                    delay: TOAST_DEFAULT_DELAY,
                },
            );

            setTimeout(() => {
                this.router.navigate(['/admin/reminders']);
            }, REDIRECT_AFTER_TIME);
        })
    }

    showEmailTemplate(): void {
        const modal = this.modalService.open(ModalComponent, { size: 'lg' });
        modal.componentInstance.body = '';
        modal.result
            .then(
                () => {},
                () => {},
            )
            .catch(() => {})
            .finally();
    }

    goBack(): void {
        this.location.back();
    }
}
