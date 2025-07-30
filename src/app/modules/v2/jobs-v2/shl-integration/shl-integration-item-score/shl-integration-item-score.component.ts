import { Component, Input } from '@angular/core';
import { ShlIntegrationItemScore } from '../models/shl.interface';

@Component({
	selector: 'hyr-shl-integration-item-score',
	templateUrl: './shl-integration-item-score.component.html',
	styleUrls: ['./shl-integration-item-score.component.scss'],
})
export class ShlIntegrationItemScoreComponent {
	@Input() shlScore!: ShlIntegrationItemScore;
	constructor() {}
}
