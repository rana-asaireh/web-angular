import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { DAYS_OF_WEEK, INTERVIEW_TIME_TYPE } from '@shared/constants';
import { InterviewGETModel, Slot } from '@shared/models/interview.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';

@Component({
	selector: 'hyr-scheduled-interview-item',
	templateUrl: './scheduled-interview-item.component.html',
	styleUrls: ['./scheduled-interview-item.component.scss'],
	providers: [DatePipe],
})
export class ScheduledInterviewItemComponent implements OnInit {
	@Input() interview!: InterviewGETModel;
	interviewerStr = '';
	interviewTimeStr = '';
	interviewDate!: Date;
	canFillEvaluation = false;
	constructor(private datePipe: DatePipe, private translate: TranslateService) {}

	ngOnInit(): void {
		this.formatInterviewerStr();
		this.getInterviewTime();
	}

	formatInterviewerStr(): void {
		const arr: string[] = [];
		const fullNamePipe = new FullNamePipe();
		this.interview.interview.interviewers.forEach(interviewer => {
			arr.push(fullNamePipe.transform(interviewer));
		});
		this.interviewerStr = arr.join(', ');
	}

	formatSlotTime(slot: Slot): string {
		const startTime = this.datePipe.transform(slot.time, 'h:mm a');
		const endTimeDateObj = new Date(slot.time);
		endTimeDateObj.setMinutes(endTimeDateObj.getMinutes() + slot.duration);
		const endTime = this.datePipe.transform(endTimeDateObj, 'h:mm a');
		const date = this.datePipe.transform(endTimeDateObj, 'd MMM, y');
		const dayOfWeek = this.translate.instant(DAYS_OF_WEEK[endTimeDateObj.getDay()]);
		let str = '';
		if (startTime && endTime && date) {
			str = `${dayOfWeek} ${startTime} - ${endTime} (${slot.timezone}) ${date}`;
		}

		return str;
	}

	getInterviewTime(): void {
		if (this.interview.interview.type === INTERVIEW_TIME_TYPE.FIXED) {
			this.interviewTimeStr = this.formatSlotTime(this.interview.interview.slots[0]);
			this.interviewDate = new Date(this.interview.interview.slots[0].time);
		} else {
			const selectedSlot = this.interview.interview.slots.find(slot => {
				return slot.response && slot.response.accepted;
			});
			if (selectedSlot) {
				this.interviewTimeStr = this.formatSlotTime(selectedSlot);
				this.interviewDate = new Date(selectedSlot.time);
			}
		}
		if (this.interviewDate < new Date() && !this.interview.evaluation) {
			// if interview time passed and evaluation form not filled allow filling evaluation form
			this.canFillEvaluation = true;
		}
	}
}
