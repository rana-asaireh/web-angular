import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FullCalendarComponent } from '@fullcalendar/angular';
import { CalendarOptions, EventSourceInput } from '@fullcalendar/core';
import TimeGridPlugin from '@fullcalendar/timegrid';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { LANGUAGE } from '@shared/constants/website-settings';
import { UserEvent, UserEventCalendar } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { yearMonthDay } from '@shared/utilities/dates';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';

@Component({
	selector: 'hyr-interviewers-calendar-view-modal',
	templateUrl: './interviewers-calendar-view-modal.component.html',
	styleUrls: ['./interviewers-calendar-view-modal.component.scss'],
})
export class InterviewersCalendarViewModalComponent implements OnInit {
	@Input() interviewers: string[] = [];
	@ViewChild('calendar') calendarComponent!: FullCalendarComponent;
	calendarOptions!: CalendarOptions;
	startDate!: Date;
	endDate!: Date;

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
		this.startDate = new Date();
		this.startDate.setDate(this.startDate.getDate() - this.startDate.getDay());

		this.endDate = new Date();
		this.endDate.setDate(this.endDate.getDate() + (6 - this.endDate.getDay()));
	}

	loadCalendar(): void {
		const currentDate = new Date();
		this.userService
			.getCalendarView({
				start_date: yearMonthDay(this.startDate),
				end_date: yearMonthDay(this.endDate),
				'interviewers[]': this.interviewers,
			})
			.subscribe((data: UserEventCalendar[]) => {
				const events: EventSourceInput = [];
				data.forEach((userEventCalendar: UserEventCalendar) => {
					userEventCalendar.calendar.forEach((userEvent: UserEvent) => {
						// Substract the timezone offset to match the current timezone of the user
						const start = new Date(userEvent.start.dateTime);
						start.setMinutes(start.getMinutes() - currentDate.getTimezoneOffset());
						const end = new Date(userEvent.end.dateTime);
						end.setMinutes(end.getMinutes() - currentDate.getTimezoneOffset());
						events.push({
							title: userEventCalendar.interviewer.full_name,
							start,
							end,
						});
					});
				});
				this.calendarOptions.events = events;
			});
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
