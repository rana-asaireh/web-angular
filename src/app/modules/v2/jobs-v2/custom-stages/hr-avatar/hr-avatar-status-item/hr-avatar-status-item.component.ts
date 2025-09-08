import { Component, Input, OnInit } from '@angular/core';
import { Summary } from '../models/hr-avatar.interface';
import { FilesService } from '@shared/services/files.service';

@Component({
	selector: 'hyr-hr-avatar-status-item',
	templateUrl: './hr-avatar-status-item.component.html',
	styleUrls: ['./hr-avatar-status-item.component.scss'],
})
export class HrAvatarStatusItemComponent implements OnInit {
	@Input() hrAvatarStatusItemName?: string = '';
	@Input() hrAvatarStatusItem?: Summary;
	@Input() hrAvatarStatusPercent?: string = '0';
	completionPercentString = '';
	scoreString = '';

	constructor(private filesService: FilesService) {}

	ngOnInit(): void {
		this.completionPercentString = `${this.hrAvatarStatusPercent}%`;
		this.scoreString = this.hrAvatarStatusItem?.battery_overall_score?.toFixed(2) as string;
	}

	openLink({ link }: { link?: string }) {
		if (link) {
			window.open(link, '_blank');
		}
	}

	downloadReport({ fileKey }: { fileKey?: string }) {
		if (fileKey) {
			this.filesService.downloadFile({ fileKey });
		}
	}
}
