import { Component, Input } from '@angular/core';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-score-with-full-mark',
	templateUrl: './score-with-full-mark.component.html',
	styleUrls: ['./score-with-full-mark.component.scss'],
})
export class ScoreWithFullMarkComponent {
	@Input() currentScore: number | undefined = 0;
	@Input() totalScore: number | undefined = 0;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
}
