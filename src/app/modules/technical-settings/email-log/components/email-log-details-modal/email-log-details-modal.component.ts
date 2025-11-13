import { Component, Input, OnInit } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { EmailLogService } from '../../services/email-log.service';
import { EmailLog } from '../../models/email-log.model';

@Component({
	selector: 'hyr-email-log-details-modal',
	templateUrl: './email-log-details-modal.component.html',
	styleUrls: ['./email-log-details-modal.component.scss'],
})
export class EmailLogDetailsModalComponent implements OnInit {
	@Input() id!: string;
	emailLog!: EmailLog;
	modalSchema: ModalWrapper = {
		title: 'technical_settings.email_log.title',
		isCloseButtonShown: true,
		scrollable: false,
		isSubmitButtonShown: false,
	};
	constructor(private emailLogService: EmailLogService) {}

	ngOnInit(): void {
		this.loadData();
	}

	loadData(): void {
		this.emailLogService.getEmailLogById({ id: this.id }).subscribe(
			data => {
				this.emailLog = data;
				this.modalSchema = {
					...this.modalSchema,
					title: this.emailLog.subject,
				};
			},
			() => {},
		);
	}
}
