import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FullCalendarComponent } from '@fullcalendar/angular';
import { CalendarOptions, EventSourceInput } from '@fullcalendar/core';
import TimeGridPlugin from '@fullcalendar/timegrid';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { CALENDAR_EVENTS_COLORS } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { UserEvent, UserEventCalendar } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import spacetime from 'spacetime';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';

@Component({
	selector: 'hyr-interviewers-calendar-view-modal',
	templateUrl: './interviewers-calendar-view-modal.component.html',
	styleUrls: ['./interviewers-calendar-view-modal.component.scss'],
})
export class InterviewersCalendarViewModalComponent implements OnInit {
	@Input() interviewers: string[] = [];
	@Input() initialDate?: Date;
	@ViewChild('calendar') calendarComponent!: FullCalendarComponent;
	calendarOptions!: CalendarOptions;
	startDate!: Date;
	endDate!: Date;
	loading = false;
	modalSchema: ModalWrapper = { title: 'talent_acquisition.schedule', isSubmitButtonShown: false };

	constructor(
		public modal: NgbActiveModal,
		private userService: UsersService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.initCalendarOptions();
		this.initCalendarDates();
		this.loadCalendar();
	}

	initCalendarOptions(): void {
		this.calendarOptions = {
			initialView: 'timeGridWeek',
			plugins: [TimeGridPlugin],
			allDaySlot: false,
			slotEventOverlap: false,
			initialDate: this.initialDate,
			customButtons: {
				prev: {
					click: () => {
						this.loadPrevWeek();
					},
				},
				next: {
					click: () => {
						this.loadNextWeek();
					},
				},
				today: {
					text: this.translateService.instant('talent_acquisition.today'),
					click: () => {
						this.initCalendarDates();
						this.loadCalendar();
						this.calendarComponent.getApi().today();
					},
				},
			},
			locale: this.currentUserService.getCurrentLanguage(),
			direction: this.currentUserService.getCurrentLanguage() === LANGUAGE.AR ? 'rtl' : 'ltr',
		};
	}

	initCalendarDates(): void {
		if (this.initialDate) {
			this.startDate = new Date(this.initialDate.getTime());
			this.endDate = new Date(this.initialDate.getTime());
		} else {
			this.startDate = new Date();
			this.endDate = new Date();
		}
		this.startDate.setDate(this.startDate.getDate() - this.startDate.getDay());

		this.endDate.setDate(this.endDate.getDate() + (6 - this.endDate.getDay()));
	}

	loadCalendar(): void {
		this.loading = true;
		this.userService
			.getCalendarView({
				start_date: this.startDate.toISOString(),
				end_date: this.endDate.toISOString(),
				'interviewers[]': this.interviewers,
			})
			.subscribe(
				(data: UserEventCalendar[]) => {
					const events: EventSourceInput = [];
					data.forEach((userEventCalendar: UserEventCalendar, index: number) => {
						userEventCalendar.calendar.forEach((userEvent: UserEvent) => {
							const start = spacetime(userEvent.start.dateTime, userEvent.start.timeZone);
							const end = spacetime(userEvent.end.dateTime, userEvent.end.timeZone);

							events.push({
								initials:
									userEventCalendar.interviewer.first_name?.substring(0, 2) +
									' ' +
									userEventCalendar.interviewer.last_name?.substring(0, 2),
								title: userEventCalendar.interviewer.full_name,
								start: start.toNativeDate(),
								end: end.toNativeDate(),
								backgroundColor: CALENDAR_EVENTS_COLORS[index],
								borderColor: CALENDAR_EVENTS_COLORS[index],
							});
						});
					});
					this.calendarOptions.events = events;
					this.loading = false;
				},
				() => {
					this.loading = false;
				},
			);
	}

	loadNextWeek(): void {
		this.startDate.setDate(this.startDate.getDate() + 7);
		this.endDate.setDate(this.endDate.getDate() + 7);
		this.loadCalendar();
		this.calendarComponent.getApi().next();
	}

	loadPrevWeek(): void {
		this.startDate.setDate(this.startDate.getDate() - 7);
		this.endDate.setDate(this.endDate.getDate() - 7);
		this.loadCalendar();
		this.calendarComponent.getApi().prev();
	}
}
