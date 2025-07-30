import { Component, Input } from '@angular/core';
import { ShlIntegrationItem } from '../models/shl.interface';
import { openLinkInNewTab } from '@shared/utilities/url';

@Component({
	selector: 'hyr-shl-integration-item',
	templateUrl: './shl-integration-item.component.html',
	styleUrls: ['./shl-integration-item.component.scss'],
})
export class ShlIntegrationItemComponent {
	@Input() shlIntegrationItem!: ShlIntegrationItem;
	constructor() {}

	openLink({ link }: { link: string }) {
		openLinkInNewTab({ link });
	}
}
