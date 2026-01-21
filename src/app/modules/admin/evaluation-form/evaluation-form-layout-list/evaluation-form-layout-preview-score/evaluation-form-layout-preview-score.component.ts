import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-evaluation-form-layout-preview-score',
	templateUrl: './evaluation-form-layout-preview-score.component.html',
	styleUrls: ['./evaluation-form-layout-preview-score.component.scss'],
})
export class EvaluationFormLayoutPreviewScoreComponent {
	@Input() score = 0;
	@Input() scoreFullMark = 0;
}
