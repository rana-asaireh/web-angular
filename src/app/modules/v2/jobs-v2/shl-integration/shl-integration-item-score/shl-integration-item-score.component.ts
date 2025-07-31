import { Component, Input, OnInit } from '@angular/core';
import { ShlIntegrationItemScore } from '../models/shl.interface';

@Component({
	selector: 'hyr-shl-integration-item-score',
	templateUrl: './shl-integration-item-score.component.html',
	styleUrls: ['./shl-integration-item-score.component.scss'],
})
export class ShlIntegrationItemScoreComponent implements OnInit {
	@Input() shlScore!: ShlIntegrationItemScore;
	shlScaleTag = '';
	shlScoreType = '';
	shlScoreValue = '';

	ngOnInit(): void {
		this.shlScaleTag = this.shlScore?.scaletag?.[0];
		this.shlScoreType = this.shlScore?.scoretype?.[0];
		this.shlScoreValue = this.shlScore?.value?.[0];
	}
}
