import { Component, Input } from '@angular/core';
import { ShlIntegrationItemResponse } from '../models/shl.interface';
import { openLinkInNewTab } from '@shared/utilities/url';

@Component({
	selector: 'hyr-shl-integration-item',
	templateUrl: './shl-integration-item.component.html',
	styleUrls: ['./shl-integration-item.component.scss'],
})
export class ShlIntegrationItemComponent {
	@Input() shlIntegrationItem!: ShlIntegrationItemResponse;

	openLink({ link }: { link: string }) {
		openLinkInNewTab({ link });
	}
}
