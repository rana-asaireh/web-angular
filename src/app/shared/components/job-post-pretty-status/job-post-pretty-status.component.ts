import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Status } from '@shared/models/job-post-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ModalComponent } from '../modal/modal.component';

@Component({
	selector: 'hyr-job-post-pretty-status',
	templateUrl: './job-post-pretty-status.component.html',
	styleUrls: ['./job-post-pretty-status.component.scss'],
})
export class JobPostPrettyStatusComponent implements OnInit, OnChanges {
	@Input() status?: Status;
	@Input() reason?: string;
	@Input() showInRow = false;
	@Input() showLeftLabel = true;
	@Input() canSetColor = true;
	@Input() showRightLabel = true;
	@Input() setStatusBold = false;
	statusTextArr: string[] = [];
	statusClass = '';

	constructor(private currentUserService: CurrentUserService, private modalService: NgbModal) {}

	ngOnInit(): void {
		this.setJobStatusText();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.status) {
			this.setJobStatusText();
		}
	}

	setJobStatusText(): void {
		const currentStatusText =
			this.status?.translations?.[this.currentUserService.getCurrentLanguage().toUpperCase()]?.name ||
			this.status?.name;
		this.statusTextArr = currentStatusText ? currentStatusText.split(' - ') : [];

		if (this.canSetColor) {
			this.setStatusClass();
		}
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

	openReasonModal(): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.header = 'talent_acquisition.reason_v2';
		modalReference.componentInstance.body = this.reason;
		modalReference.componentInstance.isSubmitButtonShown = false;
	}
}
