import { Component, Input } from '@angular/core';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-score',
	templateUrl: './score.component.html',
	styleUrls: ['./score.component.scss'],
})
export class ScoreComponent {
	@Input() currentScore: number | undefined = 0;
	@Input() maxScore: number | undefined = 0;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
}
