import { Component, Input, OnInit } from '@angular/core';
import { ShlIntegrationItemScore } from '../models/shl.interface';

@Component({
	selector: 'hyr-shl-integration-item-score',
	templateUrl: './shl-integration-item-score.component.html',
	styleUrls: ['./shl-integration-item-score.component.scss'],
})
export class ShlIntegrationItemScoreComponent implements OnInit {
	@Input() shlScore!: ShlIntegrationItemScore;
	shlInfo: { label: string; value: string }[] = [];

	ngOnInit(): void {
		this.shlInfo = [
			{ label: 'technical_settings.shl.scale_tag', value: this.shlScore?.scaletag?.[0] || '' },
			{ label: 'technical_settings.shl.score_type', value: this.shlScore?.scoretype?.[0] || '' },
			{ label: 'technical_settings.shl.score_value', value: this.shlScore?.value?.[0] || '' },
		];
	}
}
