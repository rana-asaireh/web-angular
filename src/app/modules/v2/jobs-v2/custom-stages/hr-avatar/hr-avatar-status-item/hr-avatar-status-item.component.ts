import { Component, Input, OnChanges } from '@angular/core';
import { Summary } from '../models/hr-avatar.interface';
import { FilesService } from '@shared/services/files.service';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-hr-avatar-status-item',
	templateUrl: './hr-avatar-status-item.component.html',
	styleUrls: ['./hr-avatar-status-item.component.scss'],
})
export class HrAvatarStatusItemComponent implements OnChanges {
	@Input() hrAvatarStatusItemName?: string = '';
	@Input() hrAvatarStatusItem?: Summary;
	@Input() hrAvatarStatusPercent?: string = '0';
	completionPercentString = '';
	scoreString = 0;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	constructor(private filesService: FilesService) {}

	ngOnChanges(): void {
		this.completionPercentString = `${this.hrAvatarStatusPercent}%`;
		this.scoreString = this.hrAvatarStatusItem?.battery_overall_score as number;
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
