import { Component, Input } from '@angular/core';
import { MATCHING_SCORE_PENDING } from '@shared/constants/general';

@Component({
	selector: 'hyr-matching-score',
	templateUrl: './matching-score.component.html',
	styleUrls: ['./matching-score.component.scss'],
})
export class MatchingScoreComponent {
	@Input() score?: number;
	@Input() color = '#0577E4';
	@Input() withPadding = false;
	@Input() fontClasses = 'fs-12 font-weight-bold';

	MATCHING_SCORE_PENDING = MATCHING_SCORE_PENDING;

	get hasScore(): boolean {
		return this.score !== this.MATCHING_SCORE_PENDING;
	}
}
