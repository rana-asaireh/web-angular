import { Component, Input } from '@angular/core';
import { AssessmentResult } from '../models/hr-avatar.interface';

@Component({
	selector: 'hyr-hr-avatar-status-item',
	templateUrl: './hr-avatar-status-item.component.html',
	styleUrls: ['./hr-avatar-status-item.component.scss'],
})
export class HrAvatarStatusItemComponent {
	@Input() hrAvatarStatusItem!: AssessmentResult;

	openLink({ link }: { link: string }) {
		window.open(link, '_blank');
	}
}
