import { Component, Input } from '@angular/core';
import { AssessmentResult } from '../models/hr-avatar.interface';

@Component({
	selector: 'hyr-hr-avatar-integration-item',
	templateUrl: './hr-avatar-integration-item.component.html',
	styleUrls: ['./hr-avatar-integration-item.component.scss'],
})
export class HrAvatarIntegrationItemComponent {
	@Input() hrAvatarIntegrationItem!: AssessmentResult;

	openLink({ link }: { link: string }) {
		window.open(link, '_blank');
	}
}
