import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { Status } from '@shared/models/job-post-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-job-post-pretty-status',
	templateUrl: './job-post-pretty-status.component.html',
	styleUrls: ['./job-post-pretty-status.component.scss'],
})
export class JobPostPrettyStatusComponent implements OnInit, OnChanges {
	@Input() status!: Status | undefined;
	statusTextArr: string[] = [];
	statusClass = '';

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		if (this.status) {
			this.setStatusText();
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.status) {
			this.setStatusText();
		}
	}

	setStatusText(): void {
		const currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		const currentStatusText = this.status?.translations[currentLanguage]?.name;
		this.statusTextArr = currentStatusText ? currentStatusText.split(' - ') : [];
		this.setStatusClass();
	}

	setStatusClass(): void {
		const originalStatusText = this.status?.name ? this.status?.name.split(' - ') : [];
		if (!originalStatusText) {
			return;
		}
		if (originalStatusText[1] === 'Pending') {
			this.statusClass = 'text-warning';
		} else if (originalStatusText[1] === 'Approved' || originalStatusText[1] === 'Active') {
			this.statusClass = 'text-success';
		} else if (originalStatusText[1] === 'Rejected' || originalStatusText[1] === 'Expired') {
			this.statusClass = 'text-danger';
		} else {
			this.statusClass = 'text-headings opacity-3';
		}
	}
}
